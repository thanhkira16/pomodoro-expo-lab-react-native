export type TimerMode = 'work' | 'break';

export type TimerStatus = 'idle' | 'running' | 'paused' | 'completed';

export interface TimerState {
  mode: TimerMode;
  status: TimerStatus;
  timeLeft: number;
  totalTime: number;
  currentSession: number;
}

export interface TimerSettings {
  workDuration: number; // in minutes
  breakDuration: number; // in minutes
  enableNotifications: boolean;
  enableHaptics: boolean;
  enableKeepAwake: boolean;
}

export interface SessionRecord {
  id: string;
  mode: TimerMode;
  duration: number;
  completedAt: Date;
  date: string; // YYYY-MM-DD format
}

export interface DailyStats {
  date: string;
  workSessions: number;
  breakSessions: number;
  totalWorkTime: number; // in minutes
  totalBreakTime: number; // in minutes
}