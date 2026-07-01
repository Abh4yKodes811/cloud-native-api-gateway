import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Activity, Server, Database, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import api from '../services/api';

const StatusBadge = ({ status }) => {
  if (status === 'connected' || status === 'reachable' || status === 'running' || status === 'healthy') {
    return <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-sm font-medium flex items-center gap-2"><CheckCircle2 size={16} /> OK</span>;
  }
  if (status === 'degraded') {
    return <span className="px-3 py-1 bg-amber-500/20 text-amber-400 rounded-full text-sm font-medium flex items-center gap-2"><AlertCircle size={16} /> Degraded</span>;
  }
  return <span className="px-3 py-1 bg-rose-500/20 text-rose-400 rounded-full text-sm font-medium flex items-center gap-2"><XCircle size={16} /> Error</span>;
};

export default function Health() {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    const fetchHealth = async () => {
      try {
        const res = await api.get('/health');
        setHealth(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchHealth();
    const interval = setInterval(fetchHealth, 15000);
    return () => clearInterval(interval);
  }, []);

  if (!health) return <div className="animate-pulse h-64 glass-panel bg-slate-800" />;

  return (
    <div className="space-y-6 max-w-4xl">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <Activity size={32} className="text-indigo-400" />
          System Health
        </h1>
        <p className="text-slate-400 mt-2">Real-time status of gateway microservices.</p>
      </header>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-6">
        <div className="flex justify-between items-center mb-8 pb-6 border-b border-slate-700/50">
          <div>
            <h2 className="text-xl font-semibold">Overall System Status</h2>
            <p className="text-sm text-slate-400 mt-1">Version {health.version} • Uptime {health.uptime}</p>
          </div>
          <StatusBadge status={health.status} />
        </div>

        <div className="space-y-6">
          <div className="flex justify-between items-center p-4 bg-slate-800/50 rounded-xl border border-slate-700/50">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-indigo-500/20 rounded-lg"><Activity className="text-indigo-400" size={24} /></div>
              <div>
                <h3 className="font-medium text-slate-200">API Gateway</h3>
                <p className="text-sm text-slate-400">Main entry point router</p>
              </div>
            </div>
            <StatusBadge status={health.gateway} />
          </div>

          <div className="flex justify-between items-center p-4 bg-slate-800/50 rounded-xl border border-slate-700/50">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-cyan-500/20 rounded-lg"><Server className="text-cyan-400" size={24} /></div>
              <div>
                <h3 className="font-medium text-slate-200">Backend Microservice</h3>
                <p className="text-sm text-slate-400">Resource processing engine</p>
              </div>
            </div>
            <StatusBadge status={health.backend} />
          </div>

          <div className="flex justify-between items-center p-4 bg-slate-800/50 rounded-xl border border-slate-700/50">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-rose-500/20 rounded-lg"><Database className="text-rose-400" size={24} /></div>
              <div>
                <h3 className="font-medium text-slate-200">Redis Cache</h3>
                <p className="text-sm text-slate-400">Rate limiting state store</p>
              </div>
            </div>
            <StatusBadge status={health.redis} />
          </div>
        </div>
        
        <p className="text-xs text-slate-500 mt-6 text-center">Last updated: {new Date(health.timestamp).toLocaleString()}</p>
      </motion.div>
    </div>
  );
}
