import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Activity, Server, AlertTriangle, ShieldCheck, Cpu, Database, Globe } from 'lucide-react';
import { MOCK_SERVICES, MOCK_TRAFFIC_DATA, MOCK_LATENCY_DATA, MOCK_LOGS } from '../constants';
import { ServiceStatus } from '../types';
import clsx from 'clsx';

const StatusBadge = ({ status }: { status: ServiceStatus }) => {
  const colors = {
    [ServiceStatus.HEALTHY]: 'bg-green-500/20 text-green-400 border-green-500/30',
    [ServiceStatus.WARNING]: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    [ServiceStatus.CRITICAL]: 'bg-red-500/20 text-red-400 border-red-500/30 animate-pulse',
    [ServiceStatus.MAINTENANCE]: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
  };

  return (
    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase ${colors[status]}`}>
      {status}
    </span>
  );
};

const Dashboard: React.FC = () => {
  return (
    <div className="p-6 h-full overflow-y-auto space-y-6 bg-[#0b1120]">
      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'System Status', value: 'Degraded', icon: Activity, color: 'text-red-400' },
          { label: 'Total Services', value: '12 Active', icon: Server, color: 'text-blue-400' },
          { label: 'Active Incidents', value: '2 Critical', icon: AlertTriangle, color: 'text-orange-400' },
          { label: 'AI Auto-Fixes', value: '14 Applied', icon: ShieldCheck, color: 'text-green-400' },
        ].map((stat, i) => (
          <div key={i} className="glass-panel p-4 rounded-xl flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wider">{stat.label}</p>
              <p className={`text-xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
            </div>
            <stat.icon className={`w-8 h-8 opacity-80 ${stat.color}`} />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Service Health Map (Left Column) */}
        <div className="glass-panel rounded-xl p-5 lg:col-span-2">
          <h3 className="text-sm font-bold text-slate-300 mb-4 flex items-center gap-2">
            <Globe className="w-4 h-4 text-aiops-accent" /> Service Topology & Health
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {MOCK_SERVICES.map((svc) => (
              <div key={svc.id} className="bg-slate-800/50 border border-slate-700 p-4 rounded-lg flex items-center justify-between hover:border-slate-500 transition-colors cursor-pointer group">
                <div className="flex items-center gap-3">
                  <div className={clsx(
                    "p-2 rounded-lg",
                    svc.status === 'CRITICAL' ? "bg-red-500/20" : "bg-blue-500/20"
                  )}>
                    {svc.type === 'database' ? <Database size={20} className={svc.status === 'CRITICAL' ? "text-red-400" : "text-blue-400"} /> : 
                     <Cpu size={20} className={svc.status === 'CRITICAL' ? "text-red-400" : "text-blue-400"} />}
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-slate-200">{svc.name}</h4>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                      <span>{svc.replicas} Replicas</span>
                      <span>•</span>
                      <span>{svc.latency}ms</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <StatusBadge status={svc.status} />
                  <span className="text-xs text-slate-500">{svc.errorRate}% Err</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Traffic Graph (Right Column Top) */}
        <div className="glass-panel rounded-xl p-5">
           <h3 className="text-sm font-bold text-slate-300 mb-4">Traffic (RPS)</h3>
           <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MOCK_TRAFFIC_DATA}>
                <defs>
                  <linearGradient id="colorTraffic" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="time" hide />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155' }}
                  itemStyle={{ color: '#38bdf8' }}
                />
                <Area type="monotone" dataKey="value" stroke="#38bdf8" fillOpacity={1} fill="url(#colorTraffic)" />
              </AreaChart>
            </ResponsiveContainer>
           </div>
        </div>

        {/* Latency Graph */}
        <div className="glass-panel rounded-xl p-5 lg:col-span-2">
           <h3 className="text-sm font-bold text-slate-300 mb-4 flex items-center justify-between">
              <span>Latency Anomalies (ms)</span>
              <span className="text-xs text-red-400 animate-pulse">● Spike Detected in Payments</span>
           </h3>
           <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MOCK_LATENCY_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="time" stroke="#475569" fontSize={12} />
                <YAxis stroke="#475569" fontSize={12} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155' }}
                />
                <Line type="monotone" dataKey="value" name="Avg Latency" stroke="#22c55e" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="value2" name="Payment Svc" stroke="#ef4444" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
           </div>
        </div>

        {/* Live Logs */}
        <div className="glass-panel rounded-xl p-0 overflow-hidden flex flex-col">
           <div className="p-4 border-b border-slate-700 bg-slate-800/50">
             <h3 className="text-sm font-bold text-slate-300">Live Logs</h3>
           </div>
           <div className="flex-1 overflow-y-auto p-2 space-y-1 max-h-[300px] font-mono text-xs">
             {MOCK_LOGS.map((log) => (
               <div key={log.id} className="p-2 rounded hover:bg-slate-800 transition-colors border-l-2 border-transparent hover:border-slate-500">
                 <div className="flex gap-2 mb-1">
                   <span className="text-slate-500">{log.timestamp}</span>
                   <span className={clsx(
                     "font-bold",
                     log.level === 'INFO' ? "text-blue-400" :
                     log.level === 'WARN' ? "text-yellow-400" :
                     log.level === 'ERROR' ? "text-red-400" : "text-purple-500"
                   )}>{log.level}</span>
                   <span className="text-slate-400">[{log.service}]</span>
                 </div>
                 <div className="text-slate-300 truncate pl-20">{log.message}</div>
               </div>
             ))}
           </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;