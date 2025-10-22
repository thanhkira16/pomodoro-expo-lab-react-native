import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Alert, Platform, TouchableOpacity, Modal } from 'react-native';
import Constants from 'expo-constants';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import * as Haptics from 'expo-haptics';
import { notificationService } from './src/services/NotificationService';
import { alternativeNotificationService } from './src/services/AlternativeNotificationService';
import { storageService } from './src/services/StorageService';
import { globalStyles } from './src/styles/globalStyles';
import { TimerDisplay } from './src/components/TimerDisplay';
import { HistoryScreen } from './src/components/HistoryScreen';
import { SettingsScreen } from './src/components/SettingsScreen';
import StatsScreen from './src/components/StatsScreen';
import { TimerMode, TimerStatus } from './src/types';
import { DEFAULT_WORK_DURATION, DEFAULT_BREAK_DURATION, COLORS, FONT_SIZES, SPACING } from './src/utils/constants';

type TabName = 'timer' | 'history' | 'settings' | 'stats';

const TAB_LABELS: Record<TabName, string> = {
  timer: 'Timer',
  history: 'Lịch Sử',
  settings: 'Cài Đặt',
  stats: 'Thống Kê',
};

export default function App() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [mode, setMode] = useState<TimerMode>('work');
  const [status, setStatus] = useState<TimerStatus>('idle');
  const [timeLeft, setTimeLeft] = useState(DEFAULT_WORK_DURATION * 60); // in seconds
  const [totalTime, setTotalTime] = useState(DEFAULT_WORK_DURATION * 60);
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);
  const [activeTab, setActiveTab] = useState<TabName>('timer');
  const [workDuration, setWorkDuration] = useState(DEFAULT_WORK_DURATION);
  const [breakDuration, setBreakDuration] = useState(DEFAULT_BREAK_DURATION);
  const [menuVisible, setMenuVisible] = useState(false);

  useEffect(() => {
    initializeNotifications();
    loadSettings();
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (status === 'running' && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prevTime) => {
          if (prevTime <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prevTime - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [status, timeLeft]);

  useEffect(() => {
    if (status === 'running') {
      activateKeepAwakeAsync();
    } else {
      deactivateKeepAwake();
    }

    return () => {
      deactivateKeepAwake();
    };
  }, [status]);

  const handleTimerComplete = async () => {
    setStatus('completed');
    
    // Trigger haptic feedback
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    // Send notification
    const isExpoGo = Constants.appOwnership === 'expo';
    if (isExpoGo && Platform.OS !== 'web') {
      await alternativeNotificationService.showTimerCompleteNotification(mode);
    } else {
      await notificationService.sendTimerCompleteNotification(mode);
    }
    
    // Save session to AsyncStorage
    if (sessionStartTime) {
      const endTime = new Date();
      const duration = Math.floor((endTime.getTime() - sessionStartTime.getTime()) / 1000); // in seconds
      
      await storageService.saveSession({
        id: Date.now().toString(),
        mode,
        duration: Math.floor(duration / 60), // convert to minutes
        completedAt: endTime,
        date: endTime.toISOString().split('T')[0], // YYYY-MM-DD format
      });
    }
    
    // Auto-switch to the other mode after completion
    setTimeout(() => {
      const newMode: TimerMode = mode === 'work' ? 'break' : 'work';
      const duration = newMode === 'work' ? workDuration : breakDuration;
      
      setMode(newMode);
      setTimeLeft(duration * 60);
      setTotalTime(duration * 60);
      setStatus('idle');
      setSessionStartTime(null);
    }, 2000); // Wait 2 seconds before switching
  };

  const loadSettings = async () => {
    try {
      const settings = await storageService.getSettings();
      if (settings) {
        setWorkDuration(settings.workDuration);
        setBreakDuration(settings.breakDuration);
        
        // Update timer if idle
        if (status === 'idle') {
          const duration = mode === 'work' ? settings.workDuration : settings.breakDuration;
          setTimeLeft(duration * 60);
          setTotalTime(duration * 60);
        }
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  const handleSettingsChange = (newWorkDuration: number, newBreakDuration: number) => {
    setWorkDuration(newWorkDuration);
    setBreakDuration(newBreakDuration);
    
    // Update timer if idle
    if (status === 'idle') {
      const duration = mode === 'work' ? newWorkDuration : newBreakDuration;
      setTimeLeft(duration * 60);
      setTotalTime(duration * 60);
    }
    
    // Switch to timer tab
    setActiveTab('timer');
  };

  const initializeNotifications = async () => {
    try {
      // Check if running in Expo Go
      const isExpoGo = Constants.appOwnership === 'expo';
      
      if (isExpoGo && Platform.OS !== 'web') {
        // In Expo Go, use alternative notification service
        const hasPermission = await alternativeNotificationService.initialize();
        setNotificationsEnabled(hasPermission);
        return;
      }
      
      // For production builds, try to use full notification service
      const hasPermission = await notificationService.initialize();
      setNotificationsEnabled(hasPermission);
      
      // Show alert for notification permissions if not granted
      if (!hasPermission) {
        Alert.alert(
          'Notification Permissions',
          'Please enable notifications in your device settings to receive timer alerts when sessions complete.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => console.log('Open device settings') }
          ]
        );
      }
    } catch (error) {
      console.error('Failed to initialize notifications:', error);
      
      // Fallback to alternative service
      const hasPermission = await alternativeNotificationService.initialize();
      setNotificationsEnabled(hasPermission);
    }
  };

  const handleStart = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    // Record start time if starting fresh
    if (status === 'idle') {
      setSessionStartTime(new Date());
    }
    
    setStatus('running');
  };

  const handlePause = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setStatus('paused');
  };

  const handleReset = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setStatus('idle');
    setSessionStartTime(null);
    const duration = mode === 'work' ? workDuration : breakDuration;
    setTimeLeft(duration * 60);
    setTotalTime(duration * 60);
  };

  const handleModeSwitch = async () => {
    if (status === 'running') return; // Don't allow mode switch while running
    
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const newMode: TimerMode = mode === 'work' ? 'break' : 'work';
    const duration = newMode === 'work' ? workDuration : breakDuration;
    
    setMode(newMode);
    setTimeLeft(duration * 60);
    setTotalTime(duration * 60);
    setStatus('idle');
    setSessionStartTime(null);
  };

  const handleTestNotification = async () => {
    const isExpoGo = Constants.appOwnership === 'expo';
    
    if (isExpoGo && Platform.OS !== 'web') {
      await alternativeNotificationService.showTimerCompleteNotification(mode);
    } else {
      await notificationService.sendTimerCompleteNotification(mode);
    }
  };

  const handleTabChange = (tab: TabName) => {
    setActiveTab(tab);
    setMenuVisible(false);
  };

  return (
    <View style={globalStyles.container}>
      <StatusBar style="auto" />
      
      <View style={appStyles.header}>
        <Text style={appStyles.headerTitle}>{TAB_LABELS[activeTab]}</Text>
        <TouchableOpacity
          style={appStyles.menuButton}
          onPress={() => {
            setMenuVisible(!menuVisible);
          }}
        >
          <Text style={appStyles.menuIcon}>☰</Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={menuVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <TouchableOpacity
          style={appStyles.modalOverlay}
          activeOpacity={1}
          onPress={() => setMenuVisible(false)}
        >
          <View style={appStyles.dropdownMenu}>
            {(Object.keys(TAB_LABELS) as TabName[]).map((tab) => (
              <TouchableOpacity
                key={tab}
                style={[
                  appStyles.menuItem,
                  activeTab === tab && appStyles.menuItemActive
                ]}
                onPress={() => handleTabChange(tab)}
              >
                <Text style={[
                  appStyles.menuItemText,
                  activeTab === tab && appStyles.menuItemTextActive
                ]}>
                  {TAB_LABELS[tab]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {activeTab === 'timer' ? (
        <TimerDisplay
          mode={mode}
          status={status}
          timeLeft={timeLeft}
          totalTime={totalTime}
          onStart={handleStart}
          onPause={handlePause}
          onReset={handleReset}
          onModeSwitch={handleModeSwitch}
        />
      ) : activeTab === 'history' ? (
        <HistoryScreen />
      ) : activeTab === 'settings' ? (
        <SettingsScreen onSettingsChange={handleSettingsChange} />
      ) : (
        <StatsScreen />
      )}
      
      {activeTab === 'timer' && (
        <TouchableOpacity style={appStyles.statusContainer} onPress={handleTestNotification}>
          <Text style={appStyles.statusText}>
            {Constants.appOwnership === 'expo' && Platform.OS !== 'web' ? (
              notificationsEnabled ? 
                'Notifications: Local notifications enabled' : 
                'Notifications: Service unavailable'
            ) : (
              notificationsEnabled ? 
                'Notifications: Push notifications enabled' : 
                'Notifications: Disabled'
            )}
          </Text>
          <Text style={appStyles.statusSubtext}>
            {Constants.appOwnership === 'expo' && Platform.OS !== 'web' ? (
              notificationsEnabled ? 
                'Using local notifications • Tap to test' :
                'Service initialization failed'
            ) : (
              notificationsEnabled ?
                'Tap to test notification' :
                'Enable in device settings'
            )}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const appStyles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl + 10,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.purple50,
  },
  headerTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.gray800,
  },
  menuButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: COLORS.purple50,
  },
  menuIcon: {
    fontSize: 24,
    color: COLORS.purple500,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 60,
    paddingRight: SPACING.lg,
  },
  dropdownMenu: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    minWidth: 200,
    shadowColor: COLORS.gray800,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  menuItem: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.purple50,
  },
  menuItemActive: {
    backgroundColor: COLORS.purple50,
  },
  menuItemText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.gray800,
  },
  menuItemTextActive: {
    color: COLORS.purple500,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: SPACING.xs,
    marginTop: SPACING.xl,
    marginBottom: SPACING.lg,
    gap: SPACING.xs,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: 8,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: COLORS.purple500,
  },
  tabText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.gray600,
  },
  tabTextActive: {
    color: COLORS.white,
  },
  statusContainer: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  statusText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  statusSubtext: {
    fontSize: 10,
    color: '#999',
    textAlign: 'center',
    marginTop: 4,
  },
});


