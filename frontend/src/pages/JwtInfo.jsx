import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Key, ShieldCheck, Clock } from 'lucide-react';
import { jwtDecode } from 'jwt-decode';

export default function JwtInfo() {
  const [tokenData, setTokenData] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [rawToken, setRawToken] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setRawToken(token);
      try {
        const decoded = jwtDecode(token);
        setTokenData(decoded);
      } catch (e) {
        console.error("Invalid token");
      }
    }
  }, []);

  useEffect(() => {
    if (tokenData?.exp) {
      const interval = setInterval(() => {
        const now = Math.floor(Date.now() / 1000);
        const remaining = Math.max(0, tokenData.exp - now);
        setTimeLeft(remaining);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [tokenData]);

  if (!tokenData) return <div className="text-slate-400">No token found. Please login.</div>;

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  const isExpired = timeLeft === 0;

  return (
    <div className="space-y-6 max-w-3xl">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <Key size={32} className="text-indigo-400" />
          JWT Information
        </h1>
        <p className="text-slate-400 mt-2">Inspect your local session token and validity.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-6">
          <div className="flex items-center gap-3 mb-2">
            <ShieldCheck className={isExpired ? 'text-rose-400' : 'text-emerald-400'} />
            <h2 className="text-lg font-semibold">Authentication Status</h2>
          </div>
          <p className="text-3xl font-bold mt-2">
            {isExpired ? <span className="text-rose-400">Expired</span> : <span className="text-emerald-400">Valid</span>}
          </p>
          <p className="text-sm text-slate-400 mt-1">Authenticated as {tokenData.sub}</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-panel p-6">
          <div className="flex items-center gap-3 mb-2">
            <Clock className="text-indigo-400" />
            <h2 className="text-lg font-semibold">Time Remaining</h2>
          </div>
          <p className="text-3xl font-bold mt-2 font-mono">
            {formatTime(timeLeft)}
          </p>
          <p className="text-sm text-slate-400 mt-1">Expires at {new Date(tokenData.exp * 1000).toLocaleTimeString()}</p>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-panel p-6">
        <h2 className="text-lg font-semibold mb-4">Decoded Payload</h2>
        <div className="bg-slate-900 rounded-lg p-4 font-mono text-sm text-indigo-300 border border-slate-700/50">
          <pre>{JSON.stringify(tokenData, null, 2)}</pre>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-panel p-6">
        <h2 className="text-lg font-semibold mb-4">Raw Token</h2>
        <div className="bg-slate-900 rounded-lg p-4 font-mono text-xs text-slate-400 border border-slate-700/50 break-all">
          {rawToken}
        </div>
      </motion.div>
    </div>
  );
}
