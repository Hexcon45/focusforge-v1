
import React, { useEffect, useRef } from 'react';
import { TimerMode } from '../types';
import { FOCUS_TIME_SECONDS, BREAK_TIME_SECONDS, THEME_COLORS } from '../constants';

interface TimerProps {
  mode: TimerMode;
  timeLeft: number;
  setTimeLeft: React.Dispatch<React.SetStateAction<number>>;
  isActive: boolean;
  onComplete: () => void;
  onToggle: () => void;
  onReset: () => void;
  darkMode: boolean;
}

const Timer: React.FC<TimerProps> = ({ 
  mode, timeLeft, setTimeLeft, isActive, onComplete, onToggle, onReset, darkMode 
}) => {
  const total = mode === TimerMode.FOCUS ? FOCUS_TIME_SECONDS : BREAK_TIME_SECONDS;
  const progress = ((total - timeLeft) / total) * 100;
  const theme = mode === TimerMode.FOCUS ? THEME_COLORS.focus : THEME_COLORS.break;
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = window.setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, setTimeLeft]);

  useEffect(() => {
    if (timeLeft === 0 && isActive) {
      onComplete();
    }
  }, [timeLeft, onComplete, isActive]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center w-full max-w-sm">
      <div className={`mb-12 px-6 py-2 rounded-2xl text-[10px] font-black tracking-[0.3em] uppercase transition-all duration-700 shadow-sm glass-card border ${theme.border} ${theme.text}`}>
        {mode === TimerMode.FOCUS ? 'Deep Work' : 'Refuel'}
      </div>

      <div className="relative flex items-center justify-center w-72 h-72 md:w-80 md:h-80">
        {/* Progress Ring */}
        <svg className="absolute w-[110%] h-[110%] -rotate-90">
          <circle
            cx="50%"
            cy="50%"
            r="42%"
            className={`fill-none stroke-current transition-colors duration-1000 opacity-10 ${darkMode ? 'text-white' : 'text-slate-900'}`}
            strokeWidth="1"
          />
          <circle
            cx="50%"
            cy="50%"
            r="42%"
            className={`fill-none stroke-current transition-all duration-500 ${theme.ring}`}
            strokeWidth="3"
            strokeDasharray="264%"
            strokeDashoffset={`${264 - (progress * 2.64)}%`}
            strokeLinecap="round"
          />
        </svg>

        {/* Time Display */}
        <div className={`z-10 text-8xl font-light tracking-tighter tabular-nums transition-all duration-300 ${isActive ? 'timer-active' : ''}`}>
          {formatTime(timeLeft)}
        </div>
      </div>

      <div className="flex gap-5 mt-16 w-full max-w-xs">
        <button
          onClick={onToggle}
          disabled={timeLeft === 0}
          className={`flex-[3] py-5 px-8 rounded-[2rem] font-bold text-lg transition-all shadow-xl hover:-translate-y-1 active:scale-95 disabled:opacity-50 ${theme.accent} text-white`}
        >
          {isActive ? 'Pause' : 'Start Focus'}
        </button>
        <button
          onClick={onReset}
          className={`flex-1 py-5 rounded-[2rem] font-bold transition-all glass-card hover:bg-white/60 dark:hover:bg-slate-800/60 text-slate-500 shadow-lg active:scale-95`}
        >
          <svg className="mx-auto" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
        </button>
      </div>
    </div>
  );
};

export default Timer;
