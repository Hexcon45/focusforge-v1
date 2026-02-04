
import React from 'react';
import { Stats } from '../types';

interface StatsViewProps {
  stats: Stats;
  onUpdateGoal: (newGoal: number) => void;
  darkMode: boolean;
}

const StatsView: React.FC<StatsViewProps> = ({ stats, onUpdateGoal, darkMode }) => {
  const goalProgress = Math.min((stats.today / stats.dailyGoal) * 100, 100);
  const isGoalReached = stats.today >= stats.dailyGoal;

  return (
    <div className="w-full mt-16 space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div className={`p-6 rounded-[2rem] transition-all shadow-lg glass-card border border-white/20 dark:border-slate-800/50`}>
          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Today</div>
          <div className="text-3xl font-semibold tabular-nums tracking-tight">{stats.today}</div>
          <div className="text-[10px] text-slate-500 mt-2 font-bold uppercase tracking-tighter">Sessions Finished</div>
        </div>
        <div className={`p-6 rounded-[2rem] transition-all shadow-lg glass-card border border-white/20 dark:border-slate-800/50`}>
          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Weekly</div>
          <div className="text-3xl font-semibold tabular-nums tracking-tight">{stats.week}</div>
          <div className="text-[10px] text-slate-500 mt-2 font-bold uppercase tracking-tighter">Total Completed</div>
        </div>
      </div>

      <div className={`p-8 rounded-[2.5rem] transition-all shadow-xl glass-card border border-white/20 dark:border-slate-800/50`}>
        <div className="flex justify-between items-start mb-8">
          <div>
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Daily Progress</div>
            <div className="text-2xl font-semibold flex items-baseline gap-2 tabular-nums">
              <span className="text-3xl">{stats.today}</span>
              <span className="text-slate-400 text-lg">/</span>
              <span className="text-slate-400 text-lg">{stats.dailyGoal}</span>
              {isGoalReached && (
                <span className="ml-2 text-emerald-500 text-[10px] font-black bg-emerald-100 dark:bg-emerald-950/50 px-3 py-1 rounded-full uppercase tracking-widest shadow-sm">
                  Achieved
                </span>
              )}
            </div>
          </div>
          <div className="flex gap-2 bg-white/20 dark:bg-slate-900/20 p-1.5 rounded-2xl shadow-inner">
            <button 
              onClick={() => onUpdateGoal(Math.max(1, stats.dailyGoal - 1))}
              className={`w-9 h-9 flex items-center justify-center rounded-xl font-bold text-xl transition-all ${
                darkMode 
                  ? 'bg-slate-800 text-slate-200 hover:bg-slate-700' 
                  : 'bg-white text-slate-900 hover:bg-slate-50 shadow-sm'
              }`}
              aria-label="Decrease Goal"
            >
              −
            </button>
            <button 
              onClick={() => onUpdateGoal(stats.dailyGoal + 1)}
              className={`w-9 h-9 flex items-center justify-center rounded-xl font-bold text-xl transition-all ${
                darkMode 
                  ? 'bg-slate-800 text-slate-200 hover:bg-slate-700' 
                  : 'bg-white text-slate-900 hover:bg-slate-50 shadow-sm'
              }`}
              aria-label="Increase Goal"
            >
              +
            </button>
          </div>
        </div>

        <div className={`w-full h-2.5 rounded-full overflow-hidden p-0.5 ${darkMode ? 'bg-slate-950/50' : 'bg-slate-200/50'}`}>
          <div 
            className={`h-full transition-all duration-1000 ease-[cubic-bezier(0.34,1.56,0.64,1)] rounded-full ${isGoalReached ? 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.4)]' : 'bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.3)]'}`}
            style={{ width: `${goalProgress}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default StatsView;
