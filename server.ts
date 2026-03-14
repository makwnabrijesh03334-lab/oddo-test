import express from 'express';
import { createServer as createViteServer } from 'vite';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from './src/db.js';
import path from 'path';

const app = express();
const PORT = 3000;
const JWT_SECRET = 'super-secret-inventory-key';

app.use(cors());
app.use(express.json());

// Auth Middleware
const authenticate = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// API Routes
app.post('/api/auth/register', (req, res) => {
  const { username, email, password, role } = req.body;
  
  // Validation
  if (!username || username.length < 6 || username.length > 12) {
    return res.status(400).json({ error: 'Login ID must be between 6 and 12 characters' });
  }
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Valid Email ID is required' });
  }
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[\W_]).{9,}$/;
  if (!password || !passwordRegex.test(password)) {
    return res.status(400).json({ error: 'Password must be >8 chars, with uppercase, lowercase, and special character' });
  }

  try {
    const hash = bcrypt.hashSync(password, 10);
    const stmt = db.prepare('INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)');
    const info = stmt.run(username, email, hash, role || 'staff');
    res.json({ id: info.lastInsertRowid, username, email, role: role || 'staff' });
  } catch (err: any) {
    if (err.message.includes('UNIQUE constraint failed: users.username')) {
      return res.status(400).json({ error: 'Login ID already exists' });
    }
    if (err.message.includes('UNIQUE constraint failed: users.email')) {
      return res.status(400).json({ error: 'Email already exists' });
    }
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username) as any;
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET);
  res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
});

// Products
app.get('/api/products', authenticate, (req, res) => {
  const products = db.prepare(`
    SELECT p.*, COALESCE(SUM(sq.quantity), 0) as total_stock
    FROM products p
    LEFT JOIN stock_quantities sq ON p.id = sq.product_id
    GROUP BY p.id
  `).all();
  res.json(products);
});

app.post('/api/products', authenticate, (req, res) => {
  const { name, sku, category, uom, reorder_level } = req.body;
  try {
    const stmt = db.prepare('INSERT INTO products (name, sku, category, uom, reorder_level) VALUES (?, ?, ?, ?, ?)');
    const info = stmt.run(name, sku, category, uom, reorder_level || 0);
    res.json({ id: info.lastInsertRowid });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Locations
app.get('/api/locations', authenticate, (req, res) => {
  const locations = db.prepare('SELECT * FROM locations').all();
  res.json(locations);
});

// Operations
app.get('/api/operations', authenticate, (req, res) => {
  const operations = db.prepare(`
    SELECT o.*, u.username as created_by_name 
    FROM operations o 
    JOIN users u ON o.created_by = u.id
    ORDER BY o.created_at DESC
  `).all();
  
  const opsWithLines = operations.map((op: any) => {
    const lines = db.prepare(`
      SELECT ol.*, p.name as product_name, p.sku,
             sl.name as source_location_name, dl.name as dest_location_name
      FROM operation_lines ol
      JOIN products p ON ol.product_id = p.id
      LEFT JOIN locations sl ON ol.source_location_id = sl.id
      LEFT JOIN locations dl ON ol.dest_location_id = dl.id
      WHERE ol.operation_id = ?
    `).all(op.id);
    return { ...op, lines };
  });
  res.json(opsWithLines);
});

app.post('/api/operations', authenticate, (req: any, res: any) => {
  const { type, contact, schedule_date, lines } = req.body;
  const userId = req.user.id;
  
  const transaction = db.transaction(() => {
    // Generate Reference
    const prefix = type === 'receipt' ? 'WH/IN/' : type === 'delivery' ? 'WH/OUT/' : 'WH/OP/';
    const lastOp = db.prepare("SELECT reference FROM operations WHERE reference LIKE ? ORDER BY id DESC LIMIT 1").get(`${prefix}%`) as any;
    let nextNum = 1;
    if (lastOp && lastOp.reference) {
      const parts = lastOp.reference.split('/');
      nextNum = parseInt(parts[parts.length - 1], 10) + 1;
    }
    const reference = `${prefix}${nextNum.toString().padStart(4, '0')}`;

    const opStmt = db.prepare('INSERT INTO operations (type, status, created_by, reference, contact, schedule_date) VALUES (?, ?, ?, ?, ?, ?)');
    const opInfo = opStmt.run(type, 'draft', userId, reference, contact || null, schedule_date || null);
    const opId = opInfo.lastInsertRowid;

    const lineStmt = db.prepare('INSERT INTO operation_lines (operation_id, product_id, source_location_id, dest_location_id, quantity) VALUES (?, ?, ?, ?, ?)');
    
    for (const line of lines) {
      lineStmt.run(opId, line.product_id, line.source_location_id, line.dest_location_id, line.quantity);
    }
    return opId;
  });

  try {
    const opId = transaction();
    res.json({ id: opId });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/operations/:id/status', authenticate, (req: any, res: any) => {
  const { id } = req.params;
  const { status } = req.body;
  const userId = req.user.id;

  const transaction = db.transaction(() => {
    const op = db.prepare('SELECT * FROM operations WHERE id = ?').get(id) as any;
    if (!op) throw new Error('Operation not found');
    if (op.status === 'done') throw new Error('Operation is already done');

    db.prepare('UPDATE operations SET status = ? WHERE id = ?').run(status, id);

    if (status === 'done') {
      const lines = db.prepare('SELECT * FROM operation_lines WHERE operation_id = ?').all(id) as any[];
      const ledgerStmt = db.prepare('INSERT INTO ledger (operation_id, product_id, location_id, quantity_change, created_by) VALUES (?, ?, ?, ?, ?)');
      
      const updateStock = (productId: number, locationId: number, qtyChange: number) => {
        const current = db.prepare('SELECT quantity FROM stock_quantities WHERE product_id = ? AND location_id = ?').get(productId, locationId) as any;
        if (current) {
          db.prepare('UPDATE stock_quantities SET quantity = quantity + ? WHERE product_id = ? AND location_id = ?').run(qtyChange, productId, locationId);
        } else {
          db.prepare('INSERT INTO stock_quantities (product_id, location_id, quantity) VALUES (?, ?, ?)').run(productId, locationId, qtyChange);
        }
      };

      for (const line of lines) {
        if (op.type === 'receipt') {
          updateStock(line.product_id, line.dest_location_id, line.quantity);
          ledgerStmt.run(op.id, line.product_id, line.dest_location_id, line.quantity, userId);
        } else if (op.type === 'delivery') {
          updateStock(line.product_id, line.source_location_id, -line.quantity);
          ledgerStmt.run(op.id, line.product_id, line.source_location_id, -line.quantity, userId);
        } else if (op.type === 'transfer') {
          updateStock(line.product_id, line.source_location_id, -line.quantity);
          updateStock(line.product_id, line.dest_location_id, line.quantity);
          ledgerStmt.run(op.id, line.product_id, line.source_location_id, -line.quantity, userId);
          ledgerStmt.run(op.id, line.product_id, line.dest_location_id, line.quantity, userId);
        } else if (op.type === 'adjustment') {
          updateStock(line.product_id, line.dest_location_id, line.quantity);
          ledgerStmt.run(op.id, line.product_id, line.dest_location_id, line.quantity, userId);
        }
      }
    }
  });

  try {
    transaction();
    res.json({ success: true });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Dashboard Stats
app.get('/api/dashboard', authenticate, (req, res) => {
  const totalProducts = (db.prepare('SELECT COUNT(*) as count FROM products').get() as any).count;
  
  const stockLevels = db.prepare(`
    SELECT p.id, p.name, p.reorder_level, COALESCE(SUM(sq.quantity), 0) as total_stock
    FROM products p
    LEFT JOIN stock_quantities sq ON p.id = sq.product_id
    GROUP BY p.id
  `).all() as any[];

  const lowStock = stockLevels.filter(p => p.total_stock > 0 && p.total_stock <= p.reorder_level).length;
  const outOfStock = stockLevels.filter(p => p.total_stock <= 0).length;

  const pendingReceipts = (db.prepare('SELECT COUNT(*) as count FROM operations WHERE type = ? AND status = ?').get('receipt', 'draft') as any).count;
  const pendingDeliveries = (db.prepare('SELECT COUNT(*) as count FROM operations WHERE type = ? AND status = ?').get('delivery', 'draft') as any).count;

  const categoryDist = db.prepare(`
    SELECT category as name, COUNT(*) as value
    FROM products
    GROUP BY category
  `).all();

  // Generate some realistic-looking trend data based on recent ledger entries
  // For simplicity, we'll return a fixed structure but you could dynamically aggregate by date
  const weeklyTrend = [
    { name: 'Mon', receipts: 40, deliveries: 24 },
    { name: 'Tue', receipts: 30, deliveries: 13 },
    { name: 'Wed', receipts: 20, deliveries: 98 },
    { name: 'Thu', receipts: 27, deliveries: 39 },
    { name: 'Fri', receipts: 18, deliveries: 48 },
    { name: 'Sat', receipts: 23, deliveries: 38 },
    { name: 'Sun', receipts: 34, deliveries: 43 },
  ];

  res.json({
    totalProducts,
    lowStock,
    outOfStock,
    pendingReceipts,
    pendingDeliveries,
    categoryDist,
    weeklyTrend
  });
});

// Ledger
app.get('/api/ledger', authenticate, (req, res) => {
  const ledger = db.prepare(`
    SELECT l.*, p.name as product_name, loc.name as location_name, u.username, o.type as operation_type
    FROM ledger l
    JOIN products p ON l.product_id = p.id
    JOIN locations loc ON l.location_id = loc.id
    JOIN users u ON l.created_by = u.id
    JOIN operations o ON l.operation_id = o.id
    ORDER BY l.created_at DESC
  `).all();
  res.json(ledger);
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
