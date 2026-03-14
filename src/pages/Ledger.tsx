import { useEffect, useState } from 'react';
import { useAuthStore } from '../store';
import { History, Search, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Ledger() {
  const token = useAuthStore((state) => state.token);
  const [ledger, setLedger] = useState<any[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/ledger', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.json())
      .then(setLedger)
      .catch(console.error);
  }, [token]);

  const filtered = ledger.filter(l => 
    l.product_name.toLowerCase().includes(search.toLowerCase()) || 
    l.location_name.toLowerCase().includes(search.toLowerCase()) ||
    l.operation_type.toLowerCase().includes(search.toLowerCase())
  );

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
      <motion.div variants={itemVariants} className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Stock Ledger</h1>
          <p className="text-slate-400 mt-2">Complete history of all stock movements</p>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="bg-slate-900/50 backdrop-blur-xl rounded-2xl shadow-lg border border-white/10 overflow-hidden">
        <div className="p-4 border-b border-white/10 flex gap-4">
          <div className="relative flex-1">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by product, location, or operation type..."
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
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Operation</th>
                <th className="px-6 py-4 font-medium">Product</th>
                <th className="px-6 py-4 font-medium">Location</th>
                <th className="px-6 py-4 font-medium text-right">Qty Change</th>
                <th className="px-6 py-4 font-medium">User</th>
              </tr>
            </thead>
            <motion.tbody variants={containerVariants} initial="hidden" animate="show" className="divide-y divide-white/5">
              <AnimatePresence>
                {filtered.map((l) => {
                  const isPositive = l.quantity_change > 0;
                  return (
                    <motion.tr 
                      key={l.id} 
                      variants={itemVariants}
                      initial="hidden"
                      animate="show"
                      exit={{ opacity: 0, y: -10 }}
                      className="hover:bg-white/5 transition-colors"
                    >
                      <td className="px-6 py-4 text-slate-300 whitespace-nowrap">
                        {new Date(l.created_at).toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <span className="bg-white/10 text-slate-300 border border-white/5 px-3 py-1 rounded-full text-sm font-medium capitalize">
                          {l.operation_type}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-medium text-white">{l.product_name}</td>
                      <td className="px-6 py-4 text-slate-300">{l.location_name}</td>
                      <td className="px-6 py-4 text-right">
                        <span className={`font-mono font-bold ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                          {isPositive ? '+' : ''}{l.quantity_change}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-300">{l.username}</td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                    No ledger entries found.
                  </td>
                </tr>
              )}
            </motion.tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>
  );
}
