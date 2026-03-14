import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store';
import { ArrowLeft, Box, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const VyaparSetuLogo = ({ className = "w-8 h-8" }: { className?: string }) => (
  <div className="relative flex items-center justify-center">
    <Box className={`${className} text-indigo-500 absolute`} strokeWidth={1.5} />
    <Activity className={`${className} text-emerald-400 absolute scale-50 translate-y-1`} strokeWidth={3} />
  </div>
);

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();

  const validateSignup = () => {
    if (username.length < 6 || username.length > 12) {
      return 'Login ID must be between 6 and 12 characters';
    }
    if (!email.includes('@')) {
      return 'Please enter a valid Email ID';
    }
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[\W_]).{9,}$/;
    if (!passwordRegex.test(password)) {
      return 'Password must be >8 chars, with uppercase, lowercase, and special character';
    }
    if (password !== confirmPassword) {
      return 'Passwords do not match';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!isLogin) {
      const validationError = validateSignup();
      if (validationError) {
        setError(validationError);
        return;
      }
    }

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const payload = isLogin 
      ? { username, password }
      : { username, email, password, role: 'manager' };
    
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed');
      
      if (isLogin) {
        login(data.user, data.token);
        navigate('/app');
      } else {
        setIsLogin(true);
        setError('Registration successful. Please login.');
        setPassword('');
        setConfirmPassword('');
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden selection:bg-indigo-500/30">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="max-w-md w-full bg-slate-900/60 backdrop-blur-xl rounded-2xl shadow-2xl p-8 border border-white/10 relative z-10"
      >
        <Link to="/" className="absolute top-6 left-6 text-slate-400 hover:text-white transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-slate-800/50 rounded-2xl flex items-center justify-center border border-white/10 shadow-[0_0_15px_rgba(79,70,229,0.15)] mb-4">
            <VyaparSetuLogo className="w-10 h-10" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">VyaparSetu</h1>
        </div>

        <h2 className="text-xl font-semibold text-center text-slate-200 mb-2">
          {isLogin ? 'Sign In to your account' : 'Create an account'}
        </h2>
        <p className="text-center text-sm text-slate-400 mb-8">
          {isLogin ? 'Enter your credentials to access your dashboard' : 'Sign up to start managing your inventory'}
        </p>

        {error && (
          <div className={`p-4 rounded-xl mb-6 text-sm font-medium border ${error.includes('successful') ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Login ID</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950/50 border border-white/10 text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-600"
              placeholder="6-12 characters"
              minLength={isLogin ? 1 : 6}
              maxLength={isLogin ? 50 : 12}
            />
          </div>

          <AnimatePresence mode="popLayout">
            {!isLogin && (
              <motion.div
                initial={{ opacity: 0, height: 0, y: -10 }}
                animate={{ opacity: 1, height: 'auto', y: 0 }}
                exit={{ opacity: 0, height: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <label className="block text-sm font-medium text-slate-300 mb-1.5 mt-5">Email ID</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950/50 border border-white/10 text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-600"
                  placeholder="you@company.com"
                />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-5">
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-sm font-medium text-slate-300">Password</label>
              {isLogin && (
                <button type="button" onClick={() => alert('Password reset link sent to your email.')} className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors">
                  Forgot Password?
                </button>
              )}
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950/50 border border-white/10 text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-600"
              placeholder="••••••••"
            />
          </div>

          <AnimatePresence mode="popLayout">
            {!isLogin && (
              <motion.div
                initial={{ opacity: 0, height: 0, y: -10 }}
                animate={{ opacity: 1, height: 'auto', y: 0 }}
                exit={{ opacity: 0, height: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <label className="block text-sm font-medium text-slate-300 mb-1.5 mt-5">Re-enter Password</label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950/50 border border-white/10 text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-600"
                  placeholder="••••••••"
                />
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 px-4 rounded-xl transition-all shadow-[0_0_15px_rgba(79,70,229,0.3)] hover:shadow-[0_0_25px_rgba(79,70,229,0.5)] mt-6"
          >
            {isLogin ? 'Sign In' : 'Sign Up'}
          </button>
        </form>

        <div className="mt-8 text-center">
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
              setPassword('');
              setConfirmPassword('');
            }}
            className="text-slate-400 hover:text-white text-sm font-medium transition-colors"
          >
            {isLogin ? (
              <>Don't have an account? <span className="text-indigo-400">Sign Up</span></>
            ) : (
              <>Already have an account? <span className="text-indigo-400">Sign In</span></>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
