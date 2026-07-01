import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ScrollText, Search } from 'lucide-react';
import api from '../services/api';

export default function Logs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const fetchLogs = async () => {
    try {
      const res = await api.get('/logs');
      setLogs(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 5000);
    return () => clearInterval(interval);
  }, []);

  const filteredLogs = logs.filter(log => 
    log.path.toLowerCase().includes(filter.toLowerCase()) ||
    log.request_id.toLowerCase().includes(filter.toLowerCase()) ||
    log.status.toString().includes(filter)
  );

  return (
    <div className="space-y-6">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <ScrollText size={32} className="text-indigo-400" />
          Request History
        </h1>
        <p className="text-slate-400 mt-2">Live stream of gateway access logs.</p>
      </header>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-panel flex flex-col h-[600px]">
        <div className="p-4 border-b border-slate-700/50 flex justify-between items-center bg-slate-800/50">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input 
              type="text"
              placeholder="Search logs..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div className="text-sm text-slate-400">
            Showing {filteredLogs.length} entries
          </div>
        </div>
        
        <div className="flex-1 overflow-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-400 uppercase bg-slate-900/50 sticky top-0 border-b border-slate-700/50">
              <tr>
                <th className="px-6 py-3">Timestamp</th>
                <th className="px-6 py-3">Method</th>
                <th className="px-6 py-3">Path</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Time</th>
                <th className="px-6 py-3">Request ID</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((log, i) => (
                <tr key={i} className="border-b border-slate-800 hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-3 text-slate-300 font-mono text-xs">{new Date(log.timestamp).toLocaleTimeString()}</td>
                  <td className="px-6 py-3">
                    <span className="px-2 py-1 bg-indigo-500/20 text-indigo-300 rounded font-mono text-xs font-bold">{log.method}</span>
                  </td>
                  <td className="px-6 py-3 font-mono text-slate-300">{log.path}</td>
                  <td className="px-6 py-3">
                    <span className={`font-mono font-bold ${log.status >= 400 ? (log.status === 429 ? 'text-amber-400' : 'text-rose-400') : 'text-emerald-400'}`}>
                      {log.status}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-slate-400 font-mono">{log.response_time_ms}ms</td>
                  <td className="px-6 py-3 text-slate-500 font-mono text-xs truncate max-w-[150px]" title={log.request_id}>{log.request_id}</td>
                </tr>
              ))}
              {filteredLogs.length === 0 && !loading && (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-slate-500 italic">No logs found matching your criteria.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
