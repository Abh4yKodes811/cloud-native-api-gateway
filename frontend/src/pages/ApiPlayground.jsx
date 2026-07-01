import { useState } from 'react';
import { motion } from 'framer-motion';
import { TerminalSquare, Play, Clock, Hash, AlertTriangle } from 'lucide-react';
import api from '../services/api';

export default function ApiPlayground() {
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [metrics, setMetrics] = useState(null);

  const handleTestApi = async () => {
    setLoading(true);
    setResponse(null);
    setMetrics(null);
    const start = performance.now();
    
    try {
      const res = await api.get('/api/v1/resource');
      const time = performance.now() - start;
      setResponse(res.data);
      setMetrics({
        status: res.status,
        time: `${time.toFixed(2)}ms`,
        requestId: res.headers['x-request-id'] || 'N/A'
      });
    } catch (error) {
      const time = performance.now() - start;
      setResponse(error.response?.data || { error: 'Network Error' });
      setMetrics({
        status: error.response?.status || 500,
        time: `${time.toFixed(2)}ms`,
        requestId: error.response?.headers?.['x-request-id'] || 'N/A'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <TerminalSquare size={32} className="text-indigo-400" />
          API Tester
        </h1>
        <p className="text-slate-400 mt-2">Interactive playground to test gateway routing and rate limits.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="glass-panel p-6 flex flex-col h-[500px]">
          <h2 className="text-lg font-semibold mb-4">Request Configuration</h2>
          <div className="flex-1 space-y-4">
            <div className="p-4 bg-slate-900 rounded-lg font-mono text-sm border border-slate-700/50">
              <span className="text-emerald-400 font-bold mr-2">GET</span>
              <span className="text-slate-300">/api/v1/resource</span>
            </div>
            
            <div className="p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-lg flex gap-3">
              <AlertTriangle className="text-indigo-400 shrink-0" size={20} />
              <p className="text-sm text-slate-300">
                This request will be authenticated using your JWT and routed through the API Gateway to the backend microservice.
              </p>
            </div>
          </div>

          <button 
            onClick={handleTestApi}
            disabled={loading}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg shadow-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {loading ? <span className="animate-spin w-5 h-5 border-2 border-white/30 border-t-white rounded-full"/> : <Play size={18} />}
            Execute Request
          </button>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass-panel flex flex-col h-[500px] overflow-hidden">
          <div className="p-4 border-b border-slate-700/50 bg-slate-800/50 flex justify-between items-center">
            <h2 className="text-sm font-semibold text-slate-200">Response output</h2>
            {metrics && (
              <div className="flex gap-4 text-xs font-mono">
                <span className={`flex items-center gap-1 ${metrics.status === 200 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {metrics.status} {metrics.status === 200 ? 'OK' : 'Error'}
                </span>
                <span className="flex items-center gap-1 text-slate-400"><Clock size={12}/> {metrics.time}</span>
                <span className="flex items-center gap-1 text-slate-400" title="Request ID"><Hash size={12}/> {metrics.requestId.substring(0,8)}...</span>
              </div>
            )}
          </div>
          <div className="flex-1 p-4 bg-[#0d1117] overflow-auto">
            {response ? (
              <pre className="text-sm font-mono text-emerald-300">
                {JSON.stringify(response, null, 2)}
              </pre>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-600 text-sm font-mono italic">
                Awaiting request execution...
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
