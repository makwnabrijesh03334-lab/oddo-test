import { useEffect, useState } from 'react';
import { useAuthStore } from '../store';
import { Plus, ArrowUpFromLine, Check, Clock, FileEdit, X, Search, LayoutGrid, List as ListIcon, AlertCircle, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Deliveries() {
  const { token, user } = useAuthStore();
  const [operations, setOperations] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [search, setSearch] = useState('');
  
  // Form State
  const [contact, setContact] = useState('');
  const [scheduleDate, setScheduleDate] = useState('');
  const [lines, setLines] = useState([{ product_id: '', source_location_id: '', quantity: 1 }]);
  const [stockErrors, setStockErrors] = useState<number[]>([]);

  // New Product State
  const [showNewProduct, setShowNewProduct] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: '', sku: '', category: 'General', uom: 'pcs' });

  const fetchData = () => {
    fetch('/api/operations', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => setOperations(data.filter((op: any) => op.type === 'delivery')));
    fetch('/api/products', { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()).then(setProducts);
    fetch('/api/locations', { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()).then(setLocations);
  };

  useEffect(() => { fetchData(); }, [token]);

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(newProduct),
      });
      const data = await res.json();
      if (res.ok) {
        setProducts([...products, { id: data.id, ...newProduct, total_stock: 0 }]);
        setShowNewProduct(false);
        setNewProduct({ name: '', sku: '', category: 'General', uom: 'pcs' });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const validateStock = () => {
    const errors: number[] = [];
    lines.forEach((line, idx) => {
      if (line.product_id && line.quantity) {
        const product = products.find(p => p.id === parseInt(line.product_id));
        if (product && line.quantity > product.total_stock) {
          errors.push(idx);
        }
      }
    });
    setStockErrors(errors);
    return errors.length === 0;
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStock()) return;

    try {
      await fetch('/api/operations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          type: 'delivery',
          contact,
          schedule_date: scheduleDate,
          lines: lines.map(l => ({
            product_id: parseInt(l.product_id),
            source_location_id: l.source_location_id ? parseInt(l.source_location_id) : null,
            dest_location_id: null, // Customer/External
            quantity: parseInt(l.quantity as any)
          }))
        }),
      });
      setShowModal(false);
      setContact('');
      setScheduleDate('');
      setLines([{ product_id: '', source_location_id: '', quantity: 1 }]);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const updateStatus = async (id: number, status: string) => {
    try {
      await fetch(`/api/operations/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status }),
      });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'draft': return <span className="bg-slate-500/10 border border-slate-500/20 text-slate-400 px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wider flex items-center gap-1 w-fit"><FileEdit className="w-3 h-3" /> Draft</span>;
      case 'waiting': return <span className="bg-blue-500/10 border border-blue-500/20 text-blue-400 px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wider flex items-center gap-1 w-fit"><Clock className="w-3 h-3" /> Waiting</span>;
      case 'ready': return <span className="bg-amber-500/10 border border-amber-500/20 text-amber-400 px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wider flex items-center gap-1 w-fit"><Check className="w-3 h-3" /> Ready</span>;
      case 'done': return <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wider flex items-center gap-1 w-fit"><Check className="w-3 h-3" /> Done</span>;
      default: return null;
    }
  };

  const filteredOps = operations.filter(op => {
    const term = search.toLowerCase();
    const ref = op.reference || `WH/OUT/${op.id.toString().padStart(4, '0')}`;
    return ref.toLowerCase().includes(term) || (op.contact && op.contact.toLowerCase().includes(term));
  });

  const renderKanbanColumn = (status: string, title: string) => {
    const colOps = filteredOps.filter(op => op.status === status);
    return (
      <div className="flex-1 min-w-[300px] bg-slate-900/30 rounded-2xl border border-white/5 p-4 flex flex-col gap-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-slate-300 uppercase tracking-wider text-sm">{title}</h3>
          <span className="bg-slate-800 text-slate-400 text-xs font-bold px-2 py-1 rounded-lg">{colOps.length}</span>
        </div>
        {colOps.map(op => (
          <div key={op.id} className="bg-slate-800/50 border border-white/10 rounded-xl p-4 hover:border-indigo-500/50 transition-colors cursor-pointer group shadow-lg">
            <div className="flex justify-between items-start mb-3">
              <span className="font-bold text-white">{op.reference || `WH/OUT/${op.id.toString().padStart(4, '0')}`}</span>
              {getStatusBadge(op.status)}
            </div>
            <p className="text-sm text-slate-400 mb-1">{op.contact || 'No Contact'}</p>
            <p className="text-xs text-slate-500 mb-4">{op.schedule_date ? new Date(op.schedule_date).toLocaleDateString() : 'No Date'}</p>
            
            <div className="flex gap-2 mt-auto pt-3 border-t border-white/5">
              {op.status === 'draft' && <button onClick={() => updateStatus(op.id, 'waiting')} className="flex-1 text-xs font-medium bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 py-1.5 rounded-lg transition-colors border border-blue-500/20">Mark Waiting</button>}
              {op.status === 'waiting' && <button onClick={() => updateStatus(op.id, 'ready')} className="flex-1 text-xs font-medium bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 py-1.5 rounded-lg transition-colors border border-amber-500/20">Mark Ready</button>}
              {op.status === 'ready' && <button onClick={() => updateStatus(op.id, 'done')} className="flex-1 text-xs font-medium bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 py-1.5 rounded-lg transition-colors border border-emerald-500/20">Validate</button>}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Delivery Orders</h1>
          <p className="text-slate-400 mt-2">Manage outgoing shipments and customer orders</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search reference or contact..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/50 border border-white/10 text-white focus:ring-2 focus:ring-indigo-500 outline-none placeholder:text-slate-500"
            />
          </div>
          <div className="flex bg-slate-900/50 rounded-xl border border-white/10 p-1">
            <button onClick={() => setViewMode('list')} className={`p-1.5 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-indigo-500/20 text-indigo-400' : 'text-slate-400 hover:text-white'}`}>
              <ListIcon className="w-5 h-5" />
            </button>
            <button onClick={() => setViewMode('kanban')} className={`p-1.5 rounded-lg transition-colors ${viewMode === 'kanban' ? 'bg-indigo-500/20 text-indigo-400' : 'text-slate-400 hover:text-white'}`}>
              <LayoutGrid className="w-5 h-5" />
            </button>
          </div>
          <button onClick={() => alert('Advanced filtering options coming soon.')} className="px-4 py-2.5 border border-white/10 rounded-xl text-slate-300 hover:bg-white/5 hover:text-white flex items-center gap-2 font-medium transition-colors">
            <Filter className="w-5 h-5" />
            Filters
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(79,70,229,0.3)] hover:shadow-[0_0_25px_rgba(79,70,229,0.5)] whitespace-nowrap"
          >
            <Plus className="w-5 h-5" />
            New Delivery
          </button>
        </div>
      </motion.div>

      {viewMode === 'list' ? (
        <motion.div variants={itemVariants} className="bg-slate-900/50 backdrop-blur-xl rounded-2xl shadow-lg border border-white/10 overflow-hidden">
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 text-slate-400 text-xs uppercase tracking-wider">
                  <th className="px-6 py-4 font-medium">Reference</th>
                  <th className="px-6 py-4 font-medium">Contact (To)</th>
                  <th className="px-6 py-4 font-medium">Schedule Date</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <motion.tbody variants={containerVariants} initial="hidden" animate="show" className="divide-y divide-white/5">
                <AnimatePresence>
                  {filteredOps.map((op) => (
                    <motion.tr 
                      key={op.id} 
                      variants={itemVariants}
                      initial="hidden"
                      animate="show"
                      exit={{ opacity: 0, y: -10 }}
                      className="hover:bg-white/5 transition-colors group"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-xl border border-indigo-500/20 bg-indigo-500/10">
                            <ArrowUpFromLine className="w-4 h-4 text-indigo-400" />
                          </div>
                          <span className="font-semibold text-white">{op.reference || `WH/OUT/${op.id.toString().padStart(4, '0')}`}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-300">{op.contact || '-'}</td>
                      <td className="px-6 py-4 text-slate-300">{op.schedule_date ? new Date(op.schedule_date).toLocaleDateString() : '-'}</td>
                      <td className="px-6 py-4">
                        {getStatusBadge(op.status)}
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        {op.status === 'draft' && <button onClick={() => updateStatus(op.id, 'waiting')} className="text-xs font-medium bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 px-3 py-1.5 rounded-lg transition-colors border border-blue-500/20">Mark Waiting</button>}
                        {op.status === 'waiting' && <button onClick={() => updateStatus(op.id, 'ready')} className="text-xs font-medium bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 px-3 py-1.5 rounded-lg transition-colors border border-amber-500/20">Mark Ready</button>}
                        {op.status === 'ready' && <button onClick={() => updateStatus(op.id, 'done')} className="text-xs font-medium bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 px-3 py-1.5 rounded-lg transition-colors border border-emerald-500/20">Validate</button>}
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
                {filteredOps.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                      No deliveries found.
                    </td>
                  </tr>
                )}
              </motion.tbody>
            </table>
          </div>
        </motion.div>
      ) : (
        <motion.div variants={itemVariants} className="flex gap-6 overflow-x-auto pb-4 custom-scrollbar">
          {renderKanbanColumn('draft', 'Draft')}
          {renderKanbanColumn('waiting', 'Waiting')}
          {renderKanbanColumn('ready', 'Ready')}
          {renderKanbanColumn('done', 'Done')}
        </motion.div>
      )}

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }} 
              animate={{ scale: 1, opacity: 1, y: 0 }} 
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ duration: 0.2 }}
              className="bg-slate-900 border border-white/10 rounded-2xl shadow-2xl max-w-3xl w-full p-6 max-h-[90vh] overflow-y-auto custom-scrollbar"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white">New Delivery Order</h2>
                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              {stockErrors.length > 0 && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3 text-red-400">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <p className="text-sm">Some products exceed available stock quantities. Please review the highlighted items.</p>
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Delivery Address / Contact</label>
                  <input type="text" required value={contact} onChange={e => setContact(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-slate-950/50 border border-white/10 text-white focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Customer Name or Address" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Schedule Date</label>
                  <input type="date" required value={scheduleDate} onChange={e => setScheduleDate(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-slate-950/50 border border-white/10 text-white focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Responsible Person</label>
                  <input type="text" disabled value={user?.username || ''} className="w-full px-4 py-2.5 rounded-xl bg-slate-950/50 border border-white/5 text-slate-500 cursor-not-allowed" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Operation Type</label>
                  <input type="text" disabled value="Delivery" className="w-full px-4 py-2.5 rounded-xl bg-slate-950/50 border border-white/5 text-slate-500 cursor-not-allowed" />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-white">Products</h3>
                  <div className="flex gap-3">
                    <button type="button" onClick={() => setShowNewProduct(true)} className="text-emerald-400 hover:text-emerald-300 font-medium text-sm flex items-center gap-1 transition-colors">
                      <Plus className="w-4 h-4" /> New Product
                    </button>
                    <button type="button" onClick={() => setLines([...lines, { product_id: '', source_location_id: '', quantity: 1 }])} className="text-indigo-400 hover:text-indigo-300 font-medium text-sm flex items-center gap-1 transition-colors">
                      <Plus className="w-4 h-4" /> Add Line
                    </button>
                  </div>
                </div>
                
                {showNewProduct && (
                  <div className="bg-slate-800/50 p-4 rounded-xl border border-emerald-500/20 mb-4">
                    <h4 className="text-sm font-medium text-emerald-400 mb-3">Quick Add Product</h4>
                    <div className="grid grid-cols-4 gap-3">
                      <input type="text" placeholder="Name" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} className="px-3 py-2 rounded-lg bg-slate-950/50 border border-white/10 text-white text-sm" />
                      <input type="text" placeholder="SKU" value={newProduct.sku} onChange={e => setNewProduct({...newProduct, sku: e.target.value})} className="px-3 py-2 rounded-lg bg-slate-950/50 border border-white/10 text-white text-sm" />
                      <input type="text" placeholder="UOM (e.g. pcs)" value={newProduct.uom} onChange={e => setNewProduct({...newProduct, uom: e.target.value})} className="px-3 py-2 rounded-lg bg-slate-950/50 border border-white/10 text-white text-sm" />
                      <button type="button" onClick={handleCreateProduct} className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-medium transition-colors">Save Product</button>
                    </div>
                  </div>
                )}

                {lines.map((line, idx) => {
                  const hasError = stockErrors.includes(idx);
                  const selectedProduct = products.find(p => p.id === parseInt(line.product_id));
                  
                  return (
                    <div key={idx} className={`grid grid-cols-12 gap-3 p-4 rounded-xl border transition-colors ${hasError ? 'bg-red-500/5 border-red-500/30' : 'bg-white/5 border-white/10'}`}>
                      <div className="col-span-5">
                        <label className="block text-xs font-medium text-slate-400 mb-1 uppercase tracking-wider">Product</label>
                        <select required value={line.product_id} onChange={e => {
                          const newLines = [...lines]; newLines[idx].product_id = e.target.value; setLines(newLines);
                          setStockErrors([]); // Clear errors on change
                        }} className="w-full px-3 py-2 rounded-lg bg-slate-950/50 border border-white/10 text-white focus:ring-2 focus:ring-indigo-500 outline-none">
                          <option value="">Select...</option>
                          {products.map(p => <option key={p.id} value={p.id}>{p.name} (Stock: {p.total_stock})</option>)}
                        </select>
                      </div>
                      
                      <div className="col-span-5">
                        <label className="block text-xs font-medium text-slate-400 mb-1 uppercase tracking-wider">Source Location</label>
                        <select required value={line.source_location_id} onChange={e => {
                          const newLines = [...lines]; newLines[idx].source_location_id = e.target.value; setLines(newLines);
                        }} className="w-full px-3 py-2 rounded-lg bg-slate-950/50 border border-white/10 text-white focus:ring-2 focus:ring-indigo-500 outline-none">
                          <option value="">Select...</option>
                          {locations.filter(l => l.type !== 'vendor' && l.type !== 'customer').map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                        </select>
                      </div>

                      <div className="col-span-2">
                        <label className="block text-xs font-medium text-slate-400 mb-1 uppercase tracking-wider">Qty</label>
                        <input required type="number" min="1" value={line.quantity} onChange={e => {
                          const newLines = [...lines]; newLines[idx].quantity = parseInt(e.target.value); setLines(newLines);
                          setStockErrors([]); // Clear errors on change
                        }} className={`w-full px-3 py-2 rounded-lg bg-slate-950/50 border outline-none focus:ring-2 ${hasError ? 'border-red-500/50 text-red-400 focus:ring-red-500' : 'border-white/10 text-white focus:ring-indigo-500'}`} />
                        {selectedProduct && <div className="text-[10px] mt-1 text-slate-500 text-right">Avail: {selectedProduct.total_stock}</div>}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex gap-3 pt-4 border-t border-white/10">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-3 border border-white/10 text-slate-300 rounded-xl font-medium hover:bg-white/5 transition-colors">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-500 transition-all shadow-[0_0_15px_rgba(79,70,229,0.3)]">Create Draft Delivery</button>
              </div>
            </form>
          </motion.div>
        </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
