import { motion } from 'framer-motion';
import { Settings as SettingsIcon, Trash2, Info } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Settings() {
  const clearLocalStorage = () => {
    // Keep the token, clear everything else if any
    const token = localStorage.getItem('token');
    localStorage.clear();
    if (token) localStorage.setItem('token', token);
    toast.success('Local storage cleared successfully');
  };

  return (
    <div className="space-y-6">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <SettingsIcon size={32} className="text-indigo-400" />
          Settings
        </h1>
        <p className="text-slate-400 mt-2">Manage your dashboard preferences and data.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div className="glass-panel p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-indigo-500/20 rounded-lg">
              <Trash2 className="text-indigo-400" size={20} />
            </div>
            <h2 className="text-lg font-semibold">Data Management</h2>
          </div>
          <p className="text-sm text-slate-400 mb-6">Clear your local browser data. Your session token will be preserved.</p>
          <button 
            onClick={clearLocalStorage}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors text-sm font-medium"
          >
            Clear Local Storage
          </button>
        </motion.div>

        <motion.div className="glass-panel p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-cyan-500/20 rounded-lg">
              <Info className="text-cyan-400" size={20} />
            </div>
            <h2 className="text-lg font-semibold">Application Info</h2>
          </div>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between border-b border-slate-700/50 pb-2">
              <span className="text-slate-400">Version</span>
              <span className="text-slate-200 font-medium">1.0.0</span>
            </div>
            <div className="flex justify-between border-b border-slate-700/50 pb-2">
              <span className="text-slate-400">Environment</span>
              <span className="text-slate-200 font-medium">Production</span>
            </div>
            <div className="flex justify-between pb-2">
              <span className="text-slate-400">UI Engine</span>
              <span className="text-slate-200 font-medium">React + Vite</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
