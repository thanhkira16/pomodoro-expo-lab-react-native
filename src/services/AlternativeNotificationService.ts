import * as Haptics from 'expo-haptics';
import { Alert, Platform } from 'react-native';
import Constants from 'expo-constants';
import { TimerMode } from '../types';
import { WORK_COMPLETE_NOTIFICATION, BREAK_COMPLETE_NOTIFICATION } from '../utils/constants';

// Dynamically import expo-notifications for local notifications
let Notifications: any = null;

/**
 * Alternative notification service for Expo Go
 * Uses local notifications (which work in Expo Go) instead of push notifications
 */
class AlternativeNotificationService {
  private isEnabled: boolean = false;
  private notificationPermission: boolean = false;

  /**
   * Initialize the service with local notifications
   */
  async initialize(): Promise<boolean> {
    try {
      // Import notifications module
      Notifications = await import('expo-notifications');
      
      // Configure notifications behavior for local notifications
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowBanner: true,
          shouldShowList: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
        }),
      });

      // Request permissions for better user experience
      const { status } = await Notifications.getPermissionsAsync();
      
      if (status !== 'granted') {
        const { status: requestStatus } = await Notifications.requestPermissionsAsync({
          ios: {
            allowAlert: true,
            allowBadge: false,
            allowSound: true,
          },
        });
        this.notificationPermission = requestStatus === 'granted';
      } else {
        this.notificationPermission = true;
      }

      this.isEnabled = true;
      
      return true;
    } catch (error) {
      this.isEnabled = false;
      return false;
    }
  }

  /**
   * Show completion notification using local notifications
   */
  async showTimerCompleteNotification(mode: TimerMode): Promise<void> {
    if (!this.isEnabled || !Notifications) {
      await this.showFallbackAlert(mode);
      return;
    }

    try {
      const notification = mode === 'work' 
        ? WORK_COMPLETE_NOTIFICATION 
        : BREAK_COMPLETE_NOTIFICATION;

      // Send local notification immediately
      await Notifications.scheduleNotificationAsync({
        content: {
          title: notification.title,
          body: notification.body,
          sound: true,
          data: { mode },
        },
        trigger: null, // Show immediately as local notification
      });

      // Add haptic feedback for better user experience
      await this.triggerHapticFeedback();
      
    } catch (error) {
      console.error('Error sending local notification:', error);
      
      // Fallback to alert if local notification fails
      await this.showFallbackAlert(mode);
    }
  }

  /**
   * Fallback alert if local notifications fail
   */
  private async showFallbackAlert(mode: TimerMode): Promise<void> {
    const notification = mode === 'work' 
      ? WORK_COMPLETE_NOTIFICATION 
      : BREAK_COMPLETE_NOTIFICATION;

    // Trigger haptic feedback first
    await this.triggerHapticFeedback();

    // Show alert dialog
    Alert.alert(
      notification.title,
      notification.body,
      [
        { 
          text: 'OK'
        }
      ],
      { 
        cancelable: false,
      }
    );


  }

  /**
   * Schedule local notification for timer completion
   */
  async scheduleTimerNotification(mode: TimerMode, seconds: number): Promise<string | null> {
    if (!this.isEnabled || !Notifications) {
      console.warn('Local notification service not available');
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
          sound: true,
          data: { mode },
        },
        trigger: {
          seconds,
        },
      });


      return notificationId;
    } catch (error) {
      console.error('Error scheduling local notification:', error);
      return null;
    }
  }

  /**
   * Cancel scheduled notification
   */
  async cancelNotification(notificationId: string): Promise<void> {
    try {
      if (Notifications && notificationId) {
        await Notifications.cancelScheduledNotificationAsync(notificationId);

      }
    } catch (error) {
      console.error('Error cancelling notification:', error);
    }
  }

  /**
   * Cancel all scheduled notifications
   */
  async cancelAllNotifications(): Promise<void> {
    try {
      if (Notifications) {
        await Notifications.cancelAllScheduledNotificationsAsync();

      }
    } catch (error) {
      console.error('Error cancelling all notifications:', error);
    }
  }

  /**
   * Trigger haptic feedback
   */
  async triggerHapticFeedback(): Promise<void> {
    try {
      // Use a sequence of haptics for more attention
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      
      setTimeout(async () => {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }, 200);
      
      setTimeout(async () => {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      }, 400);

    } catch (error) {
      console.error('Error triggering haptic feedback:', error);
    }
  }

  /**
   * Test notification
   */
  async testNotification(mode: TimerMode): Promise<void> {
    await this.showTimerCompleteNotification(mode);
  }



  /**
   * Check if service is enabled
   */
  get hasPermission(): boolean {
    return this.isEnabled;
  }
}

export const alternativeNotificationService = new AlternativeNotificationService();