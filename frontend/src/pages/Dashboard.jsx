import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Activity, Server, Database, Key, LayoutDashboard } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../services/api';

const StatCard = ({ title, value, icon: Icon, color, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay }}
    className="glass-panel p-6 flex items-center justify-between"
  >
    <div>
      <p className="text-slate-400 text-sm font-medium">{title}</p>
      <h3 className="text-2xl font-bold text-slate-100 mt-1 capitalize">{value}</h3>
    </div>
    <div className={`p-3 rounded-xl bg-${color}-500/20`}>
      <Icon className={`text-${color}-400`} size={24} />
    </div>
  </motion.div>
);

export default function Dashboard() {
  const [health, setHealth] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [healthRes, metricsRes] = await Promise.all([
        api.get('/health'),
        api.get('/metrics')
      ]);
      setHealth(healthRes.data);
      setMetrics(metricsRes.data);
    } catch (error) {
      console.error("Failed to fetch dashboard data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000); // 10s auto-refresh
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-10 w-48 bg-slate-800 rounded-lg"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => <div key={i} className="h-28 glass-panel bg-slate-800"></div>)}
        </div>
      </div>
    );
  }

  // Mock chart data for visuals based on total requests (as we don't have historical series in backend)
  const chartData = [
    { name: '00:00', reqs: 0 },
    { name: '04:00', reqs: metrics?.total_requests ? metrics.total_requests * 0.1 : 0 },
    { name: '08:00', reqs: metrics?.total_requests ? metrics.total_requests * 0.3 : 0 },
    { name: '12:00', reqs: metrics?.total_requests ? metrics.total_requests * 0.8 : 0 },
    { name: '16:00', reqs: metrics?.total_requests ? metrics.total_requests * 0.5 : 0 },
    { name: '20:00', reqs: metrics?.total_requests || 0 },
  ];

  return (
    <div className="space-y-6">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <LayoutDashboard size={32} className="text-indigo-400" />
          Gateway Overview
        </h1>
        <p className="text-slate-400 mt-2">Live monitoring and analytics of your microservices.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Overall Status" 
          value={health?.status || 'Unknown'} 
          icon={Activity} 
          color="indigo" 
          delay={0} 
        />
        <StatCard 
          title="Backend Service" 
          value={health?.backend || 'Unknown'} 
          icon={Server} 
          color="cyan" 
          delay={0.1} 
        />
        <StatCard 
          title="Redis Cache" 
          value={health?.redis || 'Unknown'} 
          icon={Database} 
          color="rose" 
          delay={0.2} 
        />
        <StatCard 
          title="Active Users" 
          value={metrics?.active_users || 0} 
          icon={Key} 
          color="emerald" 
          delay={0.3} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        <motion.div className="glass-panel p-6 lg:col-span-2" initial={{opacity:0}} animate={{opacity:1}}>
          <h2 className="text-lg font-semibold mb-6">Traffic Volume (Simulated History)</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorReq" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#818cf8" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" tick={{fontSize: 12}} />
                <YAxis stroke="#94a3b8" tick={{fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                  itemStyle={{ color: '#cbd5e1' }}
                />
                <Area type="monotone" dataKey="reqs" stroke="#818cf8" strokeWidth={3} fillOpacity={1} fill="url(#colorReq)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div className="glass-panel p-6" initial={{opacity:0}} animate={{opacity:1}} transition={{delay: 0.2}}>
          <h2 className="text-lg font-semibold mb-6">Current Metrics</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
              <span className="text-slate-400 text-sm">Total Requests</span>
              <span className="font-semibold">{metrics?.total_requests || 0}</span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
              <span className="text-slate-400 text-sm">Successful</span>
              <span className="font-semibold text-emerald-400">{metrics?.successful_requests || 0}</span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
              <span className="text-slate-400 text-sm">Rate Limited</span>
              <span className="font-semibold text-amber-400">{metrics?.rate_limited_requests || 0}</span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
              <span className="text-slate-400 text-sm">Errors</span>
              <span className="font-semibold text-rose-400">{metrics?.failed_requests || 0}</span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
              <span className="text-slate-400 text-sm">Avg Response Time</span>
              <span className="font-semibold">{metrics?.average_response_time || 0}ms</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
