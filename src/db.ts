import Database from 'better-sqlite3';

const db = new Database('inventory.db');

// Initialize schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'staff' -- 'manager' or 'staff'
  );

  CREATE TABLE IF NOT EXISTS locations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL -- 'warehouse', 'rack', 'vendor', 'customer'
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    sku TEXT UNIQUE NOT NULL,
    category TEXT NOT NULL,
    uom TEXT NOT NULL,
    reorder_level INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS stock_quantities (
    product_id INTEGER NOT NULL,
    location_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (product_id, location_id),
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (location_id) REFERENCES locations(id)
  );

  CREATE TABLE IF NOT EXISTS operations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL, -- 'receipt', 'delivery', 'transfer', 'adjustment'
    status TEXT NOT NULL DEFAULT 'draft', -- 'draft', 'waiting', 'ready', 'done', 'canceled'
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by INTEGER NOT NULL,
    FOREIGN KEY (created_by) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS operation_lines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    operation_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    source_location_id INTEGER,
    dest_location_id INTEGER,
    quantity INTEGER NOT NULL,
    FOREIGN KEY (operation_id) REFERENCES operations(id),
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (source_location_id) REFERENCES locations(id),
    FOREIGN KEY (dest_location_id) REFERENCES locations(id)
  );

  CREATE TABLE IF NOT EXISTS ledger (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    operation_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    location_id INTEGER NOT NULL,
    quantity_change INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by INTEGER NOT NULL,
    FOREIGN KEY (operation_id) REFERENCES operations(id),
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (location_id) REFERENCES locations(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
  );
`);

// Add new columns if they don't exist
try { db.exec("ALTER TABLE users ADD COLUMN email TEXT UNIQUE;"); } catch (e) {}
try { db.exec("ALTER TABLE operations ADD COLUMN reference TEXT UNIQUE;"); } catch (e) {}
try { db.exec("ALTER TABLE operations ADD COLUMN contact TEXT;"); } catch (e) {}
try { db.exec("ALTER TABLE operations ADD COLUMN schedule_date TEXT;"); } catch (e) {}

// Insert default locations if not exists
const locCount = db.prepare('SELECT COUNT(*) as count FROM locations').get() as { count: number };
if (locCount.count === 0) {
  const insertLoc = db.prepare('INSERT INTO locations (name, type) VALUES (?, ?)');
  insertLoc.run('Vendor A', 'vendor');
  insertLoc.run('Customer A', 'customer');
  insertLoc.run('Main Warehouse', 'warehouse');
  insertLoc.run('Production Rack', 'rack');
}

// Seed Data for Dashboard and History
const prodCount = db.prepare('SELECT COUNT(*) as count FROM products').get() as { count: number };
if (prodCount.count === 0) {
  const insertProd = db.prepare('INSERT INTO products (name, sku, category, uom, reorder_level) VALUES (?, ?, ?, ?, ?)');
  insertProd.run('MacBook Pro 16"', 'TECH-001', 'Electronics', 'pcs', 10);
  insertProd.run('Logitech MX Master 3', 'TECH-002', 'Electronics', 'pcs', 50);
  insertProd.run('Herman Miller Aeron', 'FURN-001', 'Furniture', 'pcs', 5);
  insertProd.run('LED Desk Lamp', 'FURN-002', 'Furniture', 'pcs', 20);
  insertProd.run('Keychron K2', 'TECH-003', 'Electronics', 'pcs', 15);
  insertProd.run('Printer Paper A4', 'OFF-001', 'Office Supplies', 'box', 100);
  insertProd.run('Whiteboard Markers', 'OFF-002', 'Office Supplies', 'set', 30);

  const insertStock = db.prepare('INSERT INTO stock_quantities (product_id, location_id, quantity) VALUES (?, ?, ?)');
  insertStock.run(1, 3, 45);
  insertStock.run(2, 3, 120);
  insertStock.run(3, 3, 4);
  insertStock.run(4, 3, 0);
  insertStock.run(5, 3, 12);
  insertStock.run(6, 3, 250);
  insertStock.run(7, 3, 15);

  const now = new Date();
  const d1 = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString();
  const d2 = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString();
  const d3 = new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString();

  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  let sysUserId = 1;
  if (userCount.count === 0) {
    const insertUser = db.prepare("INSERT INTO users (username, email, password_hash, role) VALUES ('system', 'system@vyaparsetu.com', 'hash', 'admin')");
    const info = insertUser.run();
    sysUserId = info.lastInsertRowid as number;
  } else {
    sysUserId = (db.prepare('SELECT id FROM users LIMIT 1').get() as any).id;
  }

  db.prepare("INSERT INTO operations (id, type, status, created_by, reference, created_at) VALUES (999, 'receipt', 'done', ?, 'WH/IN/0000', ?)").run(sysUserId, d1);
  db.prepare("INSERT INTO operations (id, type, status, created_by, reference, created_at) VALUES (998, 'delivery', 'done', ?, 'WH/OUT/0000', ?)").run(sysUserId, d2);

  const insertLedger = db.prepare('INSERT INTO ledger (operation_id, product_id, location_id, quantity_change, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?)');
  insertLedger.run(999, 1, 3, 50, sysUserId, d1);
  insertLedger.run(998, 1, 3, -5, sysUserId, d2);
  insertLedger.run(999, 2, 3, 150, sysUserId, d1);
  insertLedger.run(998, 2, 3, -30, sysUserId, d2);
  insertLedger.run(999, 3, 3, 10, sysUserId, d1);
  insertLedger.run(998, 3, 3, -6, sysUserId, d2);
  insertLedger.run(999, 4, 3, 20, sysUserId, d1);
  insertLedger.run(998, 4, 3, -20, sysUserId, d3);
  insertLedger.run(999, 5, 3, 20, sysUserId, d1);
  insertLedger.run(998, 5, 3, -8, sysUserId, d3);
  insertLedger.run(999, 6, 3, 300, sysUserId, d1);
  insertLedger.run(998, 6, 3, -50, sysUserId, d3);
  insertLedger.run(999, 7, 3, 50, sysUserId, d1);
  insertLedger.run(998, 7, 3, -35, sysUserId, d3);

  db.prepare("INSERT INTO operations (type, status, created_by, reference, contact, schedule_date) VALUES ('receipt', 'draft', ?, 'WH/IN/0001', 'TechCorp', ?)").run(sysUserId, d3);
  db.prepare("INSERT INTO operations (type, status, created_by, reference, contact, schedule_date) VALUES ('delivery', 'waiting', ?, 'WH/OUT/0001', 'Client A', ?)").run(sysUserId, d3);
}

export default db;
