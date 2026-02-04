
import React, { useState, useEffect, useCallback } from 'react';
import { TimerMode, Stats, Settings } from './types';
import { FOCUS_TIME_SECONDS, BREAK_TIME_SECONDS, DEFAULT_DAILY_GOAL, THEME_COLORS } from './constants';
import Timer from './components/Timer';
import StatsView from './components/StatsView';
import { audioService } from './services/AudioService';

const App: React.FC = () => {
  const [mode, setMode] = useState<TimerMode>(TimerMode.FOCUS);
  const [timeLeft, setTimeLeft] = useState(FOCUS_TIME_SECONDS);
  const [isActive, setIsActive] = useState(false);
  
  const [settings, setSettings] = useState<Settings>(() => {
    const saved = localStorage.getItem('ff_settings');
    return saved ? JSON.parse(saved) : { darkMode: false, ambientSound: false };
  });
  
  const [stats, setStats] = useState<Stats>(() => {
    const saved = localStorage.getItem('ff_stats');
    const now = new Date();
    const todayStr = now.toLocaleDateString();

    if (saved) {
      try {
        const parsed: Stats = JSON.parse(saved);
        const lastResetDate = new Date(parsed.lastReset);
        const diffDays = (now.getTime() - lastResetDate.getTime()) / (1000 * 60 * 60 * 24);
        
        let initialStats = { ...parsed };

        if (diffDays >= 7) {
          initialStats.week = 0;
          initialStats.lastReset = now.toISOString();
        }

        const lastSessionDateStr = new Date(parsed.lastSessionDate || parsed.lastReset).toLocaleDateString();
        if (todayStr !== lastSessionDateStr) {
          initialStats.today = 0;
        }

        return initialStats;
      } catch (e) {
        console.error("Failed to parse stats", e);
      }
    }
    
    return { 
      today: 0, 
      week: 0, 
      dailyGoal: DEFAULT_DAILY_GOAL, 
      lastReset: now.toISOString(),
      lastSessionDate: now.toISOString()
    };
  });

  useEffect(() => {
    localStorage.setItem('ff_settings', JSON.stringify(settings));
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings]);

  useEffect(() => {
    if (settings.ambientSound && isActive) {
      audioService.startWhiteNoise();
    } else {
      audioService.stopWhiteNoise();
    }
  }, [settings.ambientSound, isActive]);

  useEffect(() => {
    localStorage.setItem('ff_stats', JSON.stringify(stats));
  }, [stats]);

  const handleComplete = useCallback(() => {
    setIsActive(false);
    audioService.playCompletionBeep();
    
    if (mode === TimerMode.FOCUS) {
      const now = new Date();
      setStats(prev => ({
        ...prev,
        today: prev.today + 1,
        week: prev.week + 1,
        lastSessionDate: now.toISOString()
      }));
      setMode(TimerMode.BREAK);
      setTimeLeft(BREAK_TIME_SECONDS);
    } else {
      setMode(TimerMode.FOCUS);
      setTimeLeft(FOCUS_TIME_SECONDS);
    }
  }, [mode]);

  const toggleTimer = () => setIsActive(!isActive);
  
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(mode === TimerMode.FOCUS ? FOCUS_TIME_SECONDS : BREAK_TIME_SECONDS);
  };

  const updateGoal = (newGoal: number) => {
    setStats(prev => ({ ...prev, dailyGoal: newGoal }));
  };

  const currentTheme = mode === TimerMode.FOCUS ? THEME_COLORS.focus : THEME_COLORS.break;

  return (
    <div className={`min-h-screen transition-all duration-1000 bg-gradient-to-br ${currentTheme.bg}`}>
      <div className="max-w-2xl mx-auto px-6 py-12 md:py-16 flex flex-col items-center">
        
        {/* Header */}
        <header className="w-full flex justify-between items-center mb-12">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shadow-lg transition-all duration-500 ${mode === TimerMode.FOCUS ? 'bg-rose-500 rotate-0' : 'bg-emerald-500 rotate-45'}`}>
              F
            </div>
            <h1 className="text-xl font-bold tracking-tight opacity-80">FocusForge</h1>
          </div>
          <div className="flex gap-2">
             <button 
              onClick={() => setSettings(s => ({ ...s, ambientSound: !s.ambientSound }))}
              className={`p-3 rounded-2xl transition-all duration-300 ${settings.ambientSound ? 'text-indigo-500 bg-white/60 dark:bg-slate-900/60 shadow-md' : 'text-slate-400 hover:bg-white/40 dark:hover:bg-slate-800/40'}`}
              title="Toggle Ambient Sound"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v1a7 7 0 0 1-14 0v-1"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
            </button>
            <button 
              onClick={() => setSettings(s => ({ ...s, darkMode: !s.darkMode }))}
              className="p-3 rounded-2xl text-slate-400 hover:bg-white/40 dark:hover:bg-slate-800/40 transition-all duration-300"
              title="Toggle Theme"
            >
              {settings.darkMode ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
              )}
            </button>
          </div>
        </header>

        {/* Timer View */}
        <Timer 
          mode={mode} 
          timeLeft={timeLeft} 
          setTimeLeft={setTimeLeft}
          isActive={isActive} 
          onComplete={handleComplete}
          onToggle={toggleTimer}
          onReset={resetTimer}
          darkMode={settings.darkMode}
        />

        {/* Stats View */}
        <StatsView 
          stats={stats} 
          onUpdateGoal={updateGoal}
          darkMode={settings.darkMode}
        />
        
        <footer className="mt-16 text-center text-[10px] text-slate-400 font-bold tracking-[0.25em] uppercase opacity-60">
          Precision Focus Tools
        </footer>
      </div>
    </div>
  );
};

export default App;
