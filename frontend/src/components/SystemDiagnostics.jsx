import React from 'react';
import { Cpu, HardDrive, Activity, Key, Server, Clock } from 'lucide-react';

export default function SystemDiagnostics({ systemInfo }) {
  const formatUptime = (seconds) => {
    if (!seconds) return '00:00:00';
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="hud-panel p-4 flex flex-col gap-4">
      <div className="flex items-center justify-between border-b border-cyan-500/20 pb-2">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-cyan-400 animate-pulse" />
          <h3 className="hud-title text-sm font-bold text-cyan-300">System Telemetry</h3>
        </div>
        <span 
          className={`text-xs px-2 py-0.5 rounded font-mono font-bold ${
            systemInfo.status === 'ONLINE' 
              ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-500/40' 
              : 'bg-amber-950/80 text-amber-400 border border-amber-500/40'
          }`}
        >
          ● {systemInfo.status}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs hud-mono">
        {/* CPU Telemetry */}
        <div className="bg-slate-900/60 p-2.5 rounded border border-cyan-500/10 flex flex-col gap-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="flex items-center gap-1"><Cpu className="w-3.5 h-3.5 text-cyan-400"/> CPU</span>
            <span className="text-cyan-300 font-bold">{systemInfo.cpu_percent}%</span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-cyan-400 h-full transition-all duration-500" 
              style={{ width: `${Math.min(systemInfo.cpu_percent, 100)}%` }}
            />
          </div>
        </div>

        {/* RAM Telemetry */}
        <div className="bg-slate-900/60 p-2.5 rounded border border-cyan-500/10 flex flex-col gap-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="flex items-center gap-1"><HardDrive className="w-3.5 h-3.5 text-cyan-400"/> RAM</span>
            <span className="text-cyan-300 font-bold">{systemInfo.memory_percent}%</span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-cyan-400 h-full transition-all duration-500" 
              style={{ width: `${Math.min(systemInfo.memory_percent, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Extra Details */}
      <div className="flex flex-col gap-2 text-xs text-slate-300 hud-mono">
        <div className="flex justify-between items-center bg-slate-900/40 px-2.5 py-1.5 rounded">
          <span className="text-slate-400 flex items-center gap-1.5"><Key className="w-3.5 h-3.5 text-amber-400"/> Gemini API Key</span>
          <span className={systemInfo.gemini_key_configured ? 'text-emerald-400 font-semibold' : 'text-amber-400 font-semibold'}>
            {systemInfo.gemini_key_configured ? 'Configured' : 'Missing in .env'}
          </span>
        </div>

        <div className="flex justify-between items-center bg-slate-900/40 px-2.5 py-1.5 rounded">
          <span className="text-slate-400 flex items-center gap-1.5"><Server className="w-3.5 h-3.5 text-cyan-400"/> Core OS</span>
          <span className="text-slate-200 truncate max-w-[140px]">{systemInfo.system_os || 'Local System'}</span>
        </div>

        <div className="flex justify-between items-center bg-slate-900/40 px-2.5 py-1.5 rounded">
          <span className="text-slate-400 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-blue-400"/> Uptime</span>
          <span className="text-cyan-300 font-bold">{formatUptime(systemInfo.uptime_seconds)}</span>
        </div>
      </div>
    </div>
  );
}
