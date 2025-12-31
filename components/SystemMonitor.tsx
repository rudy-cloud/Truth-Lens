import React, { useEffect, useState } from 'react';
import { Cpu, Database, Layers, Zap } from 'lucide-react';
import { analysisWorker, WorkerStats } from '../services/analysisWorker';

export const SystemMonitor: React.FC = () => {
  const [stats, setStats] = useState<WorkerStats>({
    activeThreads: 0,
    queueDepth: 0,
    cacheHits: 0,
    totalProcessed: 0
  });

  useEffect(() => {
    // Subscribe to the worker's updates
    const unsubscribe = analysisWorker.subscribe(setStats);
    return unsubscribe;
  }, []);

  return (
    <div className="flex items-center gap-2 sm:gap-3 bg-slate-900 text-white rounded-md shadow-sm border border-slate-700 px-2 py-1.5 sm:px-2.5 transition-all">
       {/* Icon section */}
       <div className="flex items-center gap-1.5">
          <Zap size={14} className="text-yellow-400 fill-yellow-400" />
          <span className="text-[10px] font-bold uppercase tracking-wider hidden md:block text-slate-300">Engine</span>
       </div>

       {/* Divider */}
       <div className="w-px h-3 bg-slate-700 mx-0.5" />

       {/* Stats Row */}
       <div className="flex items-center gap-2 sm:gap-3 text-xs">
          
          {/* Threads */}
          <div className="flex items-center gap-1.5" title="Active WASM Threads">
            <Cpu size={13} className="text-slate-400" />
            <div className="flex gap-0.5">
              {[1, 2].map(i => (
                <div 
                  key={i}
                  className={`w-1 h-3 rounded-[1px] transition-all duration-300 ${
                    i <= stats.activeThreads ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-slate-700'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Queue - Hide on very small screens if needed, keeping mostly visible for now but compact */}
           <div className="flex items-center gap-1.5" title="Pending Queue Depth">
              <Layers size={13} className="text-slate-400" />
              <span className={`font-mono font-medium ${stats.queueDepth > 0 ? 'text-yellow-400' : 'text-slate-500'}`}>
                {stats.queueDepth}
              </span>
            </div>

            {/* Cache - Hidden on mobile to save space */}
            <div className="hidden sm:flex items-center gap-1.5" title="Local Cache Hits">
              <Database size={13} className="text-slate-400" />
              <span className="font-mono font-medium text-blue-400">
                {stats.cacheHits}
              </span>
            </div>
       </div>
    </div>
  );
};