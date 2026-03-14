import { useState } from 'react';
import { useAuthStore } from '../store';
import { User, Shield, Bell, Database, Building2, Globe, Mail, Smartphone, Key, AlertTriangle } from 'lucide-react';
import { motion } from 'motion/react';

export default function Settings() {
  const user = useAuthStore((state) => state.user);
  
  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    lowStock: true,
    dailyReport: false,
    pushNotifications: true
  });

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6 max-w-4xl pb-12">
      <motion.div variants={itemVariants}>
        <h1 className="text-3xl font-bold text-white tracking-tight">Settings</h1>
        <p className="text-slate-400 mt-2">Manage your account and system preferences</p>
      </motion.div>

      <motion.div variants={itemVariants} className="bg-slate-900/50 backdrop-blur-xl rounded-2xl shadow-lg border border-white/10 overflow-hidden">
        <div className="p-6 border-b border-white/10">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <User className="w-5 h-5 text-indigo-400" />
            Profile Information
          </h2>
          <p className="text-slate-400 text-sm mt-1">Update your account details and role.</p>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Username</label>
              <input disabled type="text" value={user?.username || ''} className="w-full px-4 py-2.5 rounded-xl bg-slate-950/50 border border-white/10 text-slate-400 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Role</label>
              <input disabled type="text" value={user?.role || ''} className="w-full px-4 py-2.5 rounded-xl bg-slate-950/50 border border-white/10 text-slate-400 outline-none capitalize" />
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="bg-slate-900/50 backdrop-blur-xl rounded-2xl shadow-lg border border-white/10 overflow-hidden">
        <div className="p-6 border-b border-white/10">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Building2 className="w-5 h-5 text-blue-400" />
            Company Details
          </h2>
          <p className="text-slate-400 text-sm mt-1">Manage your organization's information.</p>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Company Name</label>
              <input type="text" defaultValue="VyaparSetu Logistics" className="w-full px-4 py-2.5 rounded-xl bg-slate-950/50 border border-white/10 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Tax ID / GSTIN</label>
              <input type="text" defaultValue="27AADCB2230M1Z2" className="w-full px-4 py-2.5 rounded-xl bg-slate-950/50 border border-white/10 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-300 mb-1">Registered Address</label>
              <textarea defaultValue="123 Business Park, Tech City, 400001" rows={3} className="w-full px-4 py-2.5 rounded-xl bg-slate-950/50 border border-white/10 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none" />
            </div>
          </div>
          <div className="flex justify-end mt-4">
            <button className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded-xl font-medium transition-colors shadow-lg shadow-indigo-500/20">Save Details</button>
          </div>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="bg-slate-900/50 backdrop-blur-xl rounded-2xl shadow-lg border border-white/10 overflow-hidden">
        <div className="p-6 border-b border-white/10">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Bell className="w-5 h-5 text-amber-400" />
            Notifications & Alerts
          </h2>
          <p className="text-slate-400 text-sm mt-1">Choose how you want to be notified.</p>
        </div>
        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-slate-800 rounded-lg"><Mail className="w-5 h-5 text-slate-300" /></div>
              <div>
                <p className="text-white font-medium">Email Alerts</p>
                <p className="text-sm text-slate-400">Receive updates via email</p>
              </div>
            </div>
            <button 
              onClick={() => setNotifications(prev => ({...prev, emailAlerts: !prev.emailAlerts}))}
              className={`w-12 h-6 rounded-full transition-colors relative ${notifications.emailAlerts ? 'bg-indigo-500' : 'bg-slate-700'}`}
            >
              <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${notifications.emailAlerts ? 'translate-x-7' : 'translate-x-1'}`} />
            </button>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-slate-800 rounded-lg"><AlertTriangle className="w-5 h-5 text-amber-400" /></div>
              <div>
                <p className="text-white font-medium">Low Stock Warnings</p>
                <p className="text-sm text-slate-400">Get notified when items fall below reorder level</p>
              </div>
            </div>
            <button 
              onClick={() => setNotifications(prev => ({...prev, lowStock: !prev.lowStock}))}
              className={`w-12 h-6 rounded-full transition-colors relative ${notifications.lowStock ? 'bg-indigo-500' : 'bg-slate-700'}`}
            >
              <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${notifications.lowStock ? 'translate-x-7' : 'translate-x-1'}`} />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-slate-800 rounded-lg"><Smartphone className="w-5 h-5 text-slate-300" /></div>
              <div>
                <p className="text-white font-medium">Push Notifications</p>
                <p className="text-sm text-slate-400">Receive alerts on your devices</p>
              </div>
            </div>
            <button 
              onClick={() => setNotifications(prev => ({...prev, pushNotifications: !prev.pushNotifications}))}
              className={`w-12 h-6 rounded-full transition-colors relative ${notifications.pushNotifications ? 'bg-indigo-500' : 'bg-slate-700'}`}
            >
              <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${notifications.pushNotifications ? 'translate-x-7' : 'translate-x-1'}`} />
            </button>
          </div>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="bg-slate-900/50 backdrop-blur-xl rounded-2xl shadow-lg border border-white/10 overflow-hidden">
        <div className="p-6 border-b border-white/10">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Globe className="w-5 h-5 text-emerald-400" />
            Preferences
          </h2>
          <p className="text-slate-400 text-sm mt-1">Regional and display settings.</p>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Language</label>
            <select className="w-full px-4 py-2.5 rounded-xl bg-slate-950/50 border border-white/10 text-white focus:ring-2 focus:ring-indigo-500 outline-none appearance-none">
              <option value="en">English (US)</option>
              <option value="hi">Hindi</option>
              <option value="es">Spanish</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Timezone</label>
            <select className="w-full px-4 py-2.5 rounded-xl bg-slate-950/50 border border-white/10 text-white focus:ring-2 focus:ring-indigo-500 outline-none appearance-none">
              <option value="UTC">UTC (Coordinated Universal Time)</option>
              <option value="IST">IST (Indian Standard Time)</option>
              <option value="PST">PST (Pacific Standard Time)</option>
            </select>
          </div>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="bg-slate-900/50 backdrop-blur-xl rounded-2xl shadow-lg border border-white/10 overflow-hidden">
        <div className="p-6 border-b border-white/10">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Shield className="w-5 h-5 text-red-400" />
            Security
          </h2>
          <p className="text-slate-400 text-sm mt-1">Manage your password and security settings.</p>
        </div>
        <div className="p-6 flex flex-col sm:flex-row gap-4">
          <button onClick={() => alert('Password change request sent to email.')} className="px-4 py-2.5 border border-white/10 text-slate-300 rounded-xl font-medium hover:bg-white/5 transition-colors flex items-center justify-center gap-2">
            <Key className="w-4 h-4" /> Change Password
          </button>
          <button onClick={() => alert('Two-Factor Authentication setup initiated.')} className="px-4 py-2.5 border border-red-500/20 text-red-400 rounded-xl font-medium hover:bg-red-500/10 transition-colors flex items-center justify-center gap-2">
            Enable Two-Factor Auth
          </button>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="bg-slate-900/50 backdrop-blur-xl rounded-2xl shadow-lg border border-white/10 overflow-hidden">
        <div className="p-6 border-b border-white/10">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Database className="w-5 h-5 text-purple-400" />
            System Configuration
          </h2>
          <p className="text-slate-400 text-sm mt-1">Configure warehouse locations and default settings.</p>
        </div>
        <div className="p-6">
          <p className="text-slate-400 text-sm">System configuration is restricted to administrators. Please contact support to make changes to core warehouse settings.</p>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="flex justify-end pt-4">
        <button onClick={() => alert('Settings saved successfully.')} className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-3 rounded-xl font-medium transition-all shadow-[0_0_15px_rgba(79,70,229,0.3)] hover:shadow-[0_0_25px_rgba(79,70,229,0.5)] flex items-center gap-2">
          Save All Settings
        </button>
      </motion.div>
    </motion.div>
  );
}
