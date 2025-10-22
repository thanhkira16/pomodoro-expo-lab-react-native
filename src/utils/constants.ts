// Timer constants
export const DEFAULT_WORK_DURATION = 25; // minutes
export const DEFAULT_BREAK_DURATION = 5; // minutes
export const TIMER_INTERVAL = 1000; // milliseconds

// Notification constants
export const WORK_COMPLETE_NOTIFICATION = {
  title: 'Work Session Complete!',
  body: 'Great job! Time for a break.',
  sound: true,
};

export const BREAK_COMPLETE_NOTIFICATION = {
  title: 'Break Time Over!',
  body: 'Ready to get back to work?',
  sound: true,
};

// Storage keys
export const STORAGE_KEYS = {
  SETTINGS: '@pomodoro_settings',
  SESSIONS: '@pomodoro_sessions',
  STATS: '@pomodoro_stats',
} as const;

// Colors - Purple & Modern Theme
export const COLORS = {
  // Primary Colors (Purple)
  purple50: '#faf5ff',
  purple300: '#d8b4fe',
  purple500: '#a855f7',
  purple600: '#9333ea',

  // Secondary Colors (Pink)
  pink100: '#fce7f3',
  pink400: '#f472b6',
  pink800: '#9d174d',

  // Start Button Colors (Yellow/Amber)
  yellow500: '#ffca53',
  yellow600: '#f4b93e',

  // Pause Button Colors (Orange)
  orange500: '#f97316',
  orange600: '#ea580c',

  // Work Session Colors (Purple)
  red50: '#f3e8ff',
  red500: '#630db4',

  // Break Session Colors (Teal)
  teal50: '#f0fdfa',
  teal500: '#14b8a6',

  // Text Colors
  gray800: '#1f2937',
  gray600: '#4b5563',
  white: '#ffffff',

  // Semantic Colors (for easy reference)
  primary: '#a855f7', // purple500
  secondary: '#14b8a6', // teal500
  work: '#630db4', // red500 (actually purple for work)
  break: '#14b8a6', // teal500
  background: '#faf5ff', // purple50
  text: '#1f2937', // gray800
  textLight: '#4b5563', // gray600
  success: '#ffca53', // yellow500
  warning: '#f97316', // orange500
  danger: '#630db4', // red500 (actually purple)
} as const;

// Fonts and sizes
export const FONTS = {
  regular: 'System',
  bold: 'System',
  light: 'System',
} as const;

export const FONT_SIZES = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  display: 48,
} as const;

// Spacing
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
} as const;