
export enum TimerMode {
  FOCUS = 'FOCUS',
  BREAK = 'BREAK'
}

export interface Stats {
  today: number;
  week: number;
  dailyGoal: number;
  lastReset: string;        // Start of the 7-day period
  lastSessionDate: string;  // Last time a session was recorded (for daily reset)
}

export interface Settings {
  darkMode: boolean;
  ambientSound: boolean;
}
