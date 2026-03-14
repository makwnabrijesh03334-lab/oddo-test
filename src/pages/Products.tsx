import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../store';
import { Plus, Search, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Products() {
  const token = useAuthStore((state) => state.token);
  const [searchParams] = useSearchParams();
  const filterParam = searchParams.get('filter');

  const [products, setProducts] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: '', sku: '', category: '', uom: 'pcs', reorder_level: 10 });
  const [hoveredProduct, setHoveredProduct] = useState<any>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  const fetchProducts = () => {
    fetch('/api/products', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.json())
      .then(setProducts)
      .catch(console.error);
  };

  useEffect(() => {
    fetchProducts();
  }, [token]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(newProduct),
      });
      setShowModal(false);
      fetchProducts();
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                          p.sku.toLowerCase().includes(search.toLowerCase()) ||
                          p.category.toLowerCase().includes(search.toLowerCase());
    let matchesFilter = true;
    if (filterParam === 'low') matchesFilter = p.total_stock > 0 && p.total_stock <= p.reorder_level;
    if (filterParam === 'out') matchesFilter = p.total_stock <= 0;
    return matchesSearch && matchesFilter;
  });

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.05 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Products</h1>
          <p className="text-slate-400 mt-2">
            {filterParam === 'low' ? 'Showing Low Stock Products' : filterParam === 'out' ? 'Showing Out of Stock Products' : 'Manage your inventory catalog'}
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(79,70,229,0.3)] hover:shadow-[0_0_25px_rgba(79,70,229,0.5)]"
        >
          <Plus className="w-5 h-5" />
          Add Product
        </button>
      </div>

      <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl shadow-lg border border-white/10 overflow-hidden">
        <div className="p-4 border-b border-white/10 flex gap-4">
          <div className="relative flex-1">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, SKU, or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/50 border border-white/10 text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-500"
            />
          </div>
          <button onClick={() => alert('Advanced filtering options coming soon.')} className="px-4 py-2.5 border border-white/10 rounded-xl text-slate-300 hover:bg-white/5 hover:text-white flex items-center gap-2 font-medium transition-colors">
            <Filter className="w-5 h-5" />
            Filters
          </button>
        </div>

        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 text-slate-400 text-sm uppercase tracking-wider">
                <th className="px-6 py-4 font-medium">Product Name</th>
                <th className="px-6 py-4 font-medium">SKU</th>
                <th className="px-6 py-4 font-medium">Category</th>
                <th className="px-6 py-4 font-medium">Stock Level</th>
                <th className="px-6 py-4 font-medium">Status</th>
              </tr>
            </thead>
            <motion.tbody variants={containerVariants} initial="hidden" animate="show" className="divide-y divide-white/5">
              <AnimatePresence>
                {filtered.map((p) => {
                  const isLow = p.total_stock <= p.reorder_level;
                  const isOut = p.total_stock <= 0;
                  return (
                    <motion.tr 
                      variants={itemVariants}
                      key={p.id} 
                      initial="hidden"
                      animate="show"
                      exit={{ opacity: 0, y: -10 }}
                      className="hover:bg-white/5 transition-colors"
                      onMouseMove={(e) => {
                        setHoveredProduct(p);
                        setTooltipPos({ x: e.clientX, y: e.clientY });
                      }}
                      onMouseLeave={() => setHoveredProduct(null)}
                    >
                      <td className="px-6 py-4">
                        <p className="font-semibold text-white">{p.name}</p>
                        <p className="text-sm text-slate-400">{p.uom}</p>
                      </td>
                      <td className="px-6 py-4 font-mono text-sm text-slate-300">{p.sku}</td>
                      <td className="px-6 py-4 text-slate-300">
                        <span className="bg-white/10 text-slate-300 px-3 py-1 rounded-full text-sm font-medium border border-white/5">
                          {p.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-medium text-white">{p.total_stock}</td>
                      <td className="px-6 py-4">
                        {isOut ? (
                          <span className="text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-1 rounded-full text-sm font-medium">Out of Stock</span>
                        ) : isLow ? (
                          <span className="text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full text-sm font-medium">Low Stock</span>
                        ) : (
                          <span className="text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full text-sm font-medium">In Stock</span>
                        )}
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    No products found.
                  </td>
                </tr>
              )}
            </motion.tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }} 
              animate={{ scale: 1, opacity: 1, y: 0 }} 
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ duration: 0.2 }}
              className="bg-slate-900 border border-white/10 rounded-2xl shadow-2xl max-w-md w-full p-6"
            >
              <h2 className="text-2xl font-bold text-white mb-6">Add New Product</h2>
              <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Name</label>
                <input required type="text" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} className="w-full px-4 py-2.5 rounded-xl bg-slate-950/50 border border-white/10 text-white focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">SKU</label>
                  <input required type="text" value={newProduct.sku} onChange={e => setNewProduct({...newProduct, sku: e.target.value})} className="w-full px-4 py-2.5 rounded-xl bg-slate-950/50 border border-white/10 text-white focus:ring-2 focus:ring-indigo-500 outline-none font-mono" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Category</label>
                  <input required type="text" value={newProduct.category} onChange={e => setNewProduct({...newProduct, category: e.target.value})} className="w-full px-4 py-2.5 rounded-xl bg-slate-950/50 border border-white/10 text-white focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Unit of Measure</label>
                  <input required type="text" value={newProduct.uom} onChange={e => setNewProduct({...newProduct, uom: e.target.value})} className="w-full px-4 py-2.5 rounded-xl bg-slate-950/50 border border-white/10 text-white focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Reorder Level</label>
                  <input required type="number" value={newProduct.reorder_level} onChange={e => setNewProduct({...newProduct, reorder_level: parseInt(e.target.value)})} className="w-full px-4 py-2.5 rounded-xl bg-slate-950/50 border border-white/10 text-white focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
              </div>
              <div className="flex gap-3 mt-8">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2.5 border border-white/10 text-slate-300 rounded-xl font-medium hover:bg-white/5 transition-colors">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2.5 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-500 transition-colors shadow-[0_0_15px_rgba(79,70,229,0.3)]">Save Product</button>
              </div>
            </form>
          </motion.div>
        </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {hoveredProduct && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            transition={{ duration: 0.15 }}
            className="fixed z-[100] pointer-events-none bg-slate-900/95 backdrop-blur-xl border border-white/10 shadow-2xl rounded-xl p-4 w-56 transform -translate-x-1/2 -translate-y-[calc(100%+20px)]"
            style={{ left: tooltipPos.x, top: tooltipPos.y }}
          >
            <h4 className="font-bold text-white mb-3 border-b border-white/10 pb-2">{hoveredProduct.name}</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Unit of Measure</span>
                <span className="font-medium text-slate-200 bg-white/5 px-2 py-0.5 rounded-md border border-white/5">{hoveredProduct.uom}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Reorder Level</span>
                <span className="font-medium text-slate-200 bg-white/5 px-2 py-0.5 rounded-md border border-white/5">{hoveredProduct.reorder_level}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
