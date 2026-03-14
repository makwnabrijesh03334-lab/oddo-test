import { Link } from 'react-router-dom';
import { Package, ArrowRight, BarChart3, Shield, Zap, Layers, ArrowDownToLine, ArrowUpFromLine, ArrowRightLeft, Settings2 } from 'lucide-react';
import { VyaparSetuLogo } from './Login';
import { motion } from 'motion/react';

export default function Landing() {
  const fadeUp = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.2 } }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 font-sans selection:bg-indigo-500/30">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-slate-950/80 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-500/20 rounded-xl flex items-center justify-center border border-indigo-500/30">
              <VyaparSetuLogo className="w-6 h-6" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">VyaparSetu</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/login" className="text-sm font-medium text-slate-300 hover:text-white transition-colors">
              Sign In
            </Link>
            <Link to="/login" className="text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-full transition-all shadow-[0_0_15px_rgba(79,70,229,0.4)] hover:shadow-[0_0_25px_rgba(79,70,229,0.6)]">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-40 pb-20 px-6 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none"></div>
        <motion.div 
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="max-w-7xl mx-auto text-center relative z-10"
        >
          <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm font-medium text-indigo-300 mb-8">
            <span className="flex h-2 w-2 rounded-full bg-indigo-500 animate-pulse"></span>
            Next-Gen Inventory Management
          </motion.div>
          <motion.h1 variants={fadeUp} className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-tight">
            Control your warehouse <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
              in real-time.
            </span>
          </motion.h1>
          <motion.p variants={fadeUp} className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Replace manual spreadsheets with a centralized, modular platform. Track products, manage stock movements, and monitor operations with our premium enterprise SaaS platform.
          </motion.p>
          <motion.div variants={fadeUp} className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/login" className="w-full sm:w-auto flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-full font-semibold transition-all shadow-[0_0_20px_rgba(79,70,229,0.4)] hover:shadow-[0_0_30px_rgba(79,70,229,0.6)] text-lg">
              Start Managing Now <ArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* Dashboard Preview */}
      <section className="px-6 pb-24 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="rounded-2xl border border-white/10 bg-slate-900/50 backdrop-blur-xl p-2 shadow-2xl">
            <div className="rounded-xl overflow-hidden border border-white/5 relative">
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent z-10"></div>
              <img src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=2070&auto=format&fit=crop" alt="Dashboard Preview" className="w-full h-[600px] object-cover opacity-50" referrerPolicy="no-referrer" />
              <div className="absolute inset-0 z-20 flex items-center justify-center">
                 <div className="bg-slate-950/80 backdrop-blur-md border border-white/10 p-8 rounded-2xl text-center max-w-md">
                    <BarChart3 className="w-12 h-12 text-indigo-400 mx-auto mb-4" />
                    <h3 className="text-xl font-bold mb-2">Powerful Analytics</h3>
                    <p className="text-slate-400">Get deep insights into your stock levels and warehouse performance.</p>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-6 bg-slate-900/50 border-y border-white/5 relative">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Everything you need to scale</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">A complete suite of tools designed for modern logistics and warehouse operations.</p>
          </motion.div>
          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid md:grid-cols-3 gap-6"
          >
            {[
              { icon: Zap, title: 'Real-Time Tracking', desc: 'Monitor stock levels instantly as operations happen across your organization.' },
              { icon: Layers, title: 'Multi-Warehouse', desc: 'Manage inventory across multiple locations, racks, and production areas seamlessly.' },
              { icon: Shield, title: 'Smart Alerts', desc: 'Automated notifications when stock falls below predefined reorder levels.' },
            ].map((feature, idx) => (
              <motion.div variants={fadeUp} key={idx} className="bg-white/5 backdrop-blur-lg border border-white/10 p-8 rounded-3xl hover:bg-white/10 transition-colors group">
                <div className="w-12 h-12 bg-indigo-500/20 rounded-2xl flex items-center justify-center border border-indigo-500/30 mb-6 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-6 h-6 text-indigo-400" />
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-slate-400 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Workflow Section */}
      <section className="py-24 px-6 relative">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-4">How it works</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">A streamlined workflow for end-to-end inventory management.</p>
          </motion.div>
          
          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="flex flex-col md:flex-row items-center justify-between gap-4 relative"
          >
            <div className="hidden md:block absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-indigo-500/0 via-indigo-500/50 to-indigo-500/0 -translate-y-1/2 z-0"></div>
            
            {[
              { icon: ArrowDownToLine, title: 'Receive', desc: 'Goods from vendors' },
              { icon: ArrowRightLeft, title: 'Transfer', desc: 'Move within warehouse' },
              { icon: ArrowUpFromLine, title: 'Deliver', desc: 'Ship to customers' },
              { icon: Settings2, title: 'Adjust', desc: 'Correct stock levels' },
            ].map((step, idx) => (
              <motion.div variants={fadeUp} key={idx} className="relative z-10 flex flex-col items-center text-center w-full md:w-1/4">
                <div className="w-20 h-20 bg-slate-900 border-2 border-indigo-500/50 rounded-full flex items-center justify-center mb-6 shadow-[0_0_20px_rgba(79,70,229,0.2)]">
                  <step.icon className="w-8 h-8 text-indigo-400" />
                </div>
                <h3 className="text-xl font-bold mb-2">{step.title}</h3>
                <p className="text-slate-400">{step.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-white/10 bg-slate-950 text-center text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <VyaparSetuLogo className="w-5 h-5" />
            <span className="font-semibold text-slate-300">VyaparSetu</span>
          </div>
          <p>© 2026 VyaparSetu. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
