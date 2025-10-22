import AsyncStorage from '@react-native-async-storage/async-storage';
import { TimerSettings, SessionRecord, DailyStats } from '../types';
import { STORAGE_KEYS, DEFAULT_WORK_DURATION, DEFAULT_BREAK_DURATION } from '../utils/constants';

class StorageService {
  /**
   * Get timer settings from storage
   */
  async getSettings(): Promise<TimerSettings> {
    try {
      const settingsJson = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (settingsJson) {
        return JSON.parse(settingsJson);
      }
      
      // Return default settings if none exist
      const defaultSettings: TimerSettings = {
        workDuration: DEFAULT_WORK_DURATION,
        breakDuration: DEFAULT_BREAK_DURATION,
        enableNotifications: true,
        enableHaptics: true,
        enableKeepAwake: true,
      };
      
      await this.saveSettings(defaultSettings);
      return defaultSettings;
    } catch (error) {
      console.error('Error getting settings:', error);
      return {
        workDuration: DEFAULT_WORK_DURATION,
        breakDuration: DEFAULT_BREAK_DURATION,
        enableNotifications: true,
        enableHaptics: true,
        enableKeepAwake: true,
      };
    }
  }

  /**
   * Save timer settings to storage
   */
  async saveSettings(settings: TimerSettings): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  }

  /**
   * Get all session records from storage
   */
  async getSessions(): Promise<SessionRecord[]> {
    try {
      const sessionsJson = await AsyncStorage.getItem(STORAGE_KEYS.SESSIONS);
      if (sessionsJson) {
        const sessions = JSON.parse(sessionsJson);
        // Convert date strings back to Date objects
        return sessions.map((session: any) => ({
          ...session,
          completedAt: new Date(session.completedAt),
        }));
      }
      return [];
    } catch (error) {
      console.error('Error getting sessions:', error);
      return [];
    }
  }

  /**
   * Save a new session record
   */
  async saveSession(session: SessionRecord): Promise<void> {
    try {
      const existingSessions = await this.getSessions();
      const updatedSessions = [...existingSessions, session];
      await AsyncStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(updatedSessions));
    } catch (error) {
      console.error('Error saving session:', error);
    }
  }

  /**
   * Get daily statistics
   */
  async getDailyStats(date?: string): Promise<DailyStats> {
    try {
      const targetDate = date || new Date().toISOString().split('T')[0];
      const sessions = await this.getSessions();
      
      const todaySessions = sessions.filter(session => session.date === targetDate);
      
      const workSessions = todaySessions.filter(session => session.mode === 'work');
      const breakSessions = todaySessions.filter(session => session.mode === 'break');
      
      const totalWorkTime = workSessions.reduce((total, session) => total + session.duration, 0);
      const totalBreakTime = breakSessions.reduce((total, session) => total + session.duration, 0);
      
      return {
        date: targetDate,
        workSessions: workSessions.length,
        breakSessions: breakSessions.length,
        totalWorkTime: Math.round(totalWorkTime / 60), // Convert to minutes
        totalBreakTime: Math.round(totalBreakTime / 60), // Convert to minutes
      };
    } catch (error) {
      console.error('Error getting daily stats:', error);
      return {
        date: date || new Date().toISOString().split('T')[0],
        workSessions: 0,
        breakSessions: 0,
        totalWorkTime: 0,
        totalBreakTime: 0,
      };
    }
  }

  /**
   * Get statistics for multiple days
   */
  async getWeeklyStats(days: number = 7): Promise<DailyStats[]> {
    try {
      const stats: DailyStats[] = [];
      const today = new Date();
      
      for (let i = days - 1; i >= 0; i--) {
        const targetDate = new Date(today);
        targetDate.setDate(today.getDate() - i);
        const dateString = targetDate.toISOString().split('T')[0];
        
        const dayStats = await this.getDailyStats(dateString);
        stats.push(dayStats);
      }
      
      return stats;
    } catch (error) {
      console.error('Error getting weekly stats:', error);
      return [];
    }
  }

  /**
   * Clear all data (for reset functionality)
   */
  async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.SETTINGS,
        STORAGE_KEYS.SESSIONS,
        STORAGE_KEYS.STATS,
      ]);
    } catch (error) {
      console.error('Error clearing data:', error);
    }
  }
}

export const storageService = new StorageService();