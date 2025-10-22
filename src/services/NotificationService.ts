import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { WORK_COMPLETE_NOTIFICATION, BREAK_COMPLETE_NOTIFICATION } from '../utils/constants';
import { TimerMode } from '../types';

// Dynamically import expo-notifications
let Notifications: any = null;

// Initialize notifications
const initializeNotifications = async () => {
  try {
    Notifications = await import('expo-notifications');
    
    // Configure notifications behavior
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
    
    return true;
  } catch (error) {
    console.warn('expo-notifications not available:', error);
    return false;
  }
};

class NotificationService {
  private notificationPermission: boolean = false;

  /**
   * Initialize notification service and request permissions
   */
  async initialize(): Promise<boolean> {
    try {
      // First check if notifications are available
      const notificationsAvailable = await initializeNotifications();
      
      if (!notificationsAvailable) {
        console.warn('Notifications not available in this environment');
        this.notificationPermission = false;
        return false;
      }

      // Check if we're in Expo Go
      const isExpoGo = Constants.appOwnership === 'expo';
      
      if (Platform.OS === 'android' && !isExpoGo) {
        await Notifications.setNotificationChannelAsync('pomodoro', {
          name: 'Pomodoro Timer',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF6B6B',
        });
      }

      // Try to get and request permissions
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      console.log('Current notification permission status:', existingStatus);

      if (existingStatus !== 'granted') {
        console.log('Requesting notification permissions...');
        const { status } = await Notifications.requestPermissionsAsync({
          ios: {
            allowAlert: true,
            allowBadge: true,
            allowSound: true,
            allowAnnouncements: false,
          },
        });
        finalStatus = status;
        console.log('Permission request result:', status);
      }

      this.notificationPermission = finalStatus === 'granted';
      
      if (!this.notificationPermission) {
        console.warn('Notification permissions not granted. Status:', finalStatus);
        
        // In Expo Go, we might still be able to show local notifications
        if (isExpoGo) {
          console.log('Running in Expo Go - local notifications may still work for development');
          return true; // Return true to allow local notifications in development
        }
      } else {
        console.log('Notification permissions granted successfully');
      }

      return this.notificationPermission || isExpoGo;
    } catch (error) {
      console.error('Error initializing notifications:', error);
      this.notificationPermission = false;
      
      // In Expo Go, still allow for development purposes
      const isExpoGo = Constants.appOwnership === 'expo';
      return isExpoGo;
    }
  }

  /**
   * Send notification when timer completes
   */
  async sendTimerCompleteNotification(mode: TimerMode): Promise<void> {
    if (!this.notificationPermission || !Notifications) {
      console.warn('Notifications not available');
      // Still trigger haptic feedback even if notifications aren't available
      await this.triggerHapticFeedback();
      return;
    }

    try {
      const notification = mode === 'work' 
        ? WORK_COMPLETE_NOTIFICATION 
        : BREAK_COMPLETE_NOTIFICATION;

      await Notifications.scheduleNotificationAsync({
        content: {
          title: notification.title,
          body: notification.body,
          sound: notification.sound,
        },
        trigger: null, // Show immediately
      });

      // Add haptic feedback
      await this.triggerHapticFeedback();
    } catch (error) {
      console.error('Error sending notification:', error);
      // Still try haptic feedback
      await this.triggerHapticFeedback();
    }
  }

  /**
   * Schedule a notification for when timer completes
   */
  async scheduleTimerNotification(mode: TimerMode, seconds: number): Promise<string | null> {
    if (!this.notificationPermission || !Notifications) {
      console.warn('Notifications not available');
      return null;
    }

    try {
      const notification = mode === 'work' 
        ? WORK_COMPLETE_NOTIFICATION 
        : BREAK_COMPLETE_NOTIFICATION;

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: notification.title,
          body: notification.body,
          sound: notification.sound,
        },
        trigger: {
          seconds,
          channelId: 'pomodoro',
        },
      });

      return notificationId;
    } catch (error) {
      console.error('Error scheduling notification:', error);
      return null;
    }
  }

  /**
   * Cancel a scheduled notification
   */
  async cancelNotification(notificationId: string): Promise<void> {
    if (!Notifications) return;
    
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (error) {
      console.error('Error canceling notification:', error);
    }
  }

  /**
   * Cancel all scheduled notifications
   */
  async cancelAllNotifications(): Promise<void> {
    if (!Notifications) return;
    
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Error canceling all notifications:', error);
    }
  }

  /**
   * Trigger haptic feedback
   */
  async triggerHapticFeedback(): Promise<void> {
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error('Error triggering haptic feedback:', error);
    }
  }

  /**
   * Check if notifications are permitted
   */
  get hasPermission(): boolean {
    return this.notificationPermission;
  }
}

export const notificationService = new NotificationService();