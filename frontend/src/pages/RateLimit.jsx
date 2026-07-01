import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, Zap, Clock, RefreshCw } from 'lucide-react';
import api from '../services/api';

export default function RateLimit() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [timeUntilReset, setTimeUntilReset] = useState(0);

  const triggerRequest = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/v1/resource');
      updateFromHeaders(res.headers);
    } catch (err) {
      if (err.response?.headers) {
        updateFromHeaders(err.response.headers, true);
      }
    } finally {
      setLoading(false);
    }
  };

  const updateFromHeaders = (headers, isError = false) => {
    const limit = parseInt(headers['x-ratelimit-limit'] || 5);
    const remaining = parseInt(headers['x-ratelimit-remaining'] || 0);
    const resetTime = parseInt(headers['x-ratelimit-reset'] || 0);
    
    setData({ limit, remaining, resetTime, isError });
  };

  useEffect(() => {
    if (data?.resetTime) {
      const interval = setInterval(() => {
        const now = Math.floor(Date.now() / 1000);
        const remaining = Math.max(0, data.resetTime - now);
        setTimeUntilReset(remaining);
        if (remaining === 0 && data.remaining === 0) {
          setData(prev => ({ ...prev, remaining: prev.limit, isError: false }));
        }
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [data]);

  const percentage = data ? ((data.limit - data.remaining) / data.limit) * 100 : 0;
  const isExhausted = data?.remaining === 0;

  return (
    <div className="space-y-6 max-w-3xl">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <ShieldAlert size={32} className="text-indigo-400" />
          Rate Limiter Status
        </h1>
        <p className="text-slate-400 mt-2">Visualizing the Redis Sliding Window algorithm in real-time.</p>
      </header>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-8">
        {!data ? (
          <div className="text-center py-12">
            <Zap size={48} className="mx-auto text-slate-600 mb-4" />
            <h3 className="text-lg font-medium text-slate-300">No Rate Limit Data</h3>
            <p className="text-slate-500 mb-6">Send a request to fetch current rate limit headers.</p>
            <button 
              onClick={triggerRequest}
              className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors"
            >
              Trigger Request
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex justify-between items-end">
              <div>
                <h3 className="text-2xl font-bold text-white mb-1">
                  {data.limit - data.remaining} / {data.limit} Requests
                </h3>
                <p className="text-slate-400 text-sm">Used in the current sliding window</p>
              </div>
              <button 
                onClick={triggerRequest}
                disabled={loading || isExhausted}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg flex items-center gap-2 disabled:opacity-50"
              >
                <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                Send Request
              </button>
            </div>

            <div className="relative pt-1">
              <div className="flex mb-2 items-center justify-between">
                <div>
                  <span className={`text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full ${isExhausted ? 'text-rose-400 bg-rose-500/20' : 'text-indigo-400 bg-indigo-500/20'}`}>
                    {isExhausted ? 'Limit Exceeded' : 'Quota Available'}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-semibold inline-block text-slate-300">
                    {Math.round(percentage)}%
                  </span>
                </div>
              </div>
              <div className="overflow-hidden h-3 mb-4 text-xs flex rounded-full bg-slate-800 border border-slate-700/50">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ duration: 0.5 }}
                  className={`shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center ${isExhausted ? 'bg-rose-500' : 'bg-indigo-500'}`}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-700/50">
              <div className="p-4 bg-slate-900/50 rounded-xl">
                <p className="text-slate-400 text-sm mb-1">Remaining Quota</p>
                <p className={`text-2xl font-bold ${isExhausted ? 'text-rose-400' : 'text-emerald-400'}`}>{data.remaining}</p>
              </div>
              <div className="p-4 bg-slate-900/50 rounded-xl">
                <p className="text-slate-400 text-sm mb-1 flex items-center gap-2"><Clock size={14}/> Window Reset</p>
                <p className="text-2xl font-bold text-slate-200">
                  {timeUntilReset > 0 ? `${timeUntilReset}s` : 'Fresh'}
                </p>
              </div>
            </div>

            {data.isError && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-lg text-rose-300 text-sm">
                <strong>HTTP 429 Too Many Requests:</strong> You have exceeded your 60-second sliding window limit. Please wait {timeUntilReset} seconds before trying again.
              </motion.div>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}
