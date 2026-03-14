import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store';
import { Package, AlertTriangle, XCircle, ArrowDownToLine, ArrowUpFromLine, ArrowRightLeft, Clock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { motion, AnimatePresence } from 'motion/react';

export default function Dashboard() {
  const token = useAuthStore((state) => state.token);
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>(null);
  const [recentLedger, setRecentLedger] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/dashboard', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then(setStats)
      .catch(console.error);

    fetch('/api/ledger', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setRecentLedger(data.slice(0, 8)))
      .catch(console.error);
  }, [token]);

  if (!stats) return (
    <div className="animate-pulse space-y-8">
      <div className="h-10 bg-white/5 rounded-lg w-1/4"></div>
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        {[1,2,3,4,5].map(i => <div key={i} className="h-32 bg-white/5 rounded-2xl"></div>)}
      </div>
    </div>
  );

  const cards = [
    { title: 'Total Products', value: stats.totalProducts, icon: Package, color: 'text-blue-400', bg: 'bg-blue-500/20', border: 'border-blue-500/30', shadow: 'hover:shadow-[0_0_20px_rgba(59,130,246,0.2)]', link: '/app/products' },
    { title: 'Low Stock', value: stats.lowStock, icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-500/20', border: 'border-amber-500/30', shadow: 'hover:shadow-[0_0_20px_rgba(245,158,11,0.2)]', link: '/app/products?filter=low' },
    { title: 'Out of Stock', value: stats.outOfStock, icon: XCircle, color: 'text-red-400', bg: 'bg-red-500/20', border: 'border-red-500/30', shadow: 'hover:shadow-[0_0_20px_rgba(239,68,68,0.2)]', link: '/app/products?filter=out' },
    { title: 'Pending Receipts', value: stats.pendingReceipts, icon: ArrowDownToLine, color: 'text-emerald-400', bg: 'bg-emerald-500/20', border: 'border-emerald-500/30', shadow: 'hover:shadow-[0_0_20px_rgba(16,185,129,0.2)]', link: '/app/receipts' },
    { title: 'Pending Deliveries', value: stats.pendingDeliveries, icon: ArrowUpFromLine, color: 'text-indigo-400', bg: 'bg-indigo-500/20', border: 'border-indigo-500/30', shadow: 'hover:shadow-[0_0_20px_rgba(99,102,241,0.2)]', link: '/app/deliveries' },
  ];

  const chartData = stats.weeklyTrend || [];
  const categoryData = stats.categoryDist || [];
  const COLORS = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 300, damping: 24 } }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8"
    >
      <motion.div variants={itemVariants}>
        <h1 className="text-3xl font-bold text-white tracking-tight">Dashboard Overview</h1>
        <p className="text-slate-400 mt-2">Real-time insights into your warehouse operations.</p>
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div 
              key={idx} 
              whileHover={{ scale: 1.02, y: -5 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate(card.link)}
              className={`bg-slate-900/50 backdrop-blur-xl rounded-2xl p-6 border border-white/10 flex items-center gap-4 transition-all duration-300 ${card.shadow} hover:border-white/20 group cursor-pointer`}
            >
              <div className={`${card.bg} ${card.border} border w-14 h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110`}>
                <Icon className={`w-7 h-7 ${card.color}`} />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-400">{card.title}</p>
                <p className="text-2xl font-bold text-white">{card.value}</p>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart Section */}
        <motion.div variants={itemVariants} className="lg:col-span-2 bg-slate-900/50 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-lg">
          <h2 className="text-xl font-bold text-white mb-6">Weekly Operations</h2>
          <div className="h-[300px] w-full">
            <AnimatePresence mode="wait">
              {chartData.length > 0 ? (
                <motion.div
                  key="chart"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="w-full h-full"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '0.75rem', color: '#f8fafc' }}
                        itemStyle={{ color: '#f8fafc' }}
                        cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                      />
                      <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                      <Bar dataKey="receipts" fill="#4f46e5" radius={[4, 4, 0, 0]} name="Receipts" />
                      <Bar dataKey="deliveries" fill="#0ea5e9" radius={[4, 4, 0, 0]} name="Deliveries" />
                    </BarChart>
                  </ResponsiveContainer>
                </motion.div>
              ) : (
                <motion.div
                  key="no-data"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full h-full flex items-center justify-center"
                >
                  <p className="text-slate-500 text-sm">No weekly data available.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Category Distribution */}
        <motion.div variants={itemVariants} className="bg-slate-900/50 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-lg flex flex-col">
          <h2 className="text-xl font-bold text-white mb-6">Products by Category</h2>
          <div className="flex-1 min-h-[300px] w-full flex items-center justify-center">
            <AnimatePresence mode="wait">
              {categoryData.length > 0 ? (
                <motion.div
                  key="pie-chart"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="w-full h-full"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="45%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {categoryData.map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '0.75rem', color: '#f8fafc' }}
                        itemStyle={{ color: '#f8fafc' }}
                      />
                      <Legend iconType="circle" />
                    </PieChart>
                  </ResponsiveContainer>
                </motion.div>
              ) : (
                <motion.div
                  key="no-pie-data"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full h-full flex items-center justify-center"
                >
                  <p className="text-slate-500 text-sm">No category data available.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Recent Activity Section */}
        <motion.div variants={itemVariants} className="lg:col-span-3 bg-slate-900/50 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-lg flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-white">Recent Activity</h2>
            <button onClick={() => navigate('/app/ledger')} className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1">
              View All <ArrowRightLeft className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {recentLedger.length > 0 ? recentLedger.map((l) => {
              const isPositive = l.quantity_change > 0;
              return (
                <motion.div 
                  key={l.id} 
                  whileHover={{ scale: 1.02 }}
                  className="flex items-start gap-4 p-4 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors"
                >
                  <div className={`mt-1 p-2 rounded-lg ${
                    l.operation_type === 'receipt' ? 'bg-emerald-500/20 text-emerald-400' :
                    l.operation_type === 'delivery' ? 'bg-indigo-500/20 text-indigo-400' :
                    l.operation_type === 'transfer' ? 'bg-blue-500/20 text-blue-400' : 'bg-amber-500/20 text-amber-400'
                  }`}>
                    {l.operation_type === 'receipt' ? <ArrowDownToLine className="w-4 h-4" /> :
                     l.operation_type === 'delivery' ? <ArrowUpFromLine className="w-4 h-4" /> :
                     l.operation_type === 'transfer' ? <ArrowRightLeft className="w-4 h-4" /> :
                     <Package className="w-4 h-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{l.product_name}</p>
                    <p className="text-xs text-slate-400 truncate capitalize">{l.operation_type} • {l.location_name}</p>
                    <p className="text-[10px] text-slate-500 mt-1">{new Date(l.created_at).toLocaleDateString()} {new Date(l.created_at).toLocaleTimeString()}</p>
                  </div>
                  <div className={`text-sm font-bold font-mono ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                    {isPositive ? '+' : ''}{l.quantity_change}
                  </div>
                </motion.div>
              );
            }) : (
              <p className="text-slate-500 text-sm py-8 col-span-full text-center">No recent activity.</p>
            )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
