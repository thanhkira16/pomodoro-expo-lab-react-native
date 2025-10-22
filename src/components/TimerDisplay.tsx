import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { TimerMode, TimerStatus } from '../types';
import { COLORS, FONT_SIZES, SPACING } from '../utils/constants';
import { globalStyles } from '../styles/globalStyles';
import { CircularProgress } from './CircularProgress';

interface TimerDisplayProps {
  mode: TimerMode;
  status: TimerStatus;
  timeLeft: number; // in seconds
  totalTime: number; // in seconds
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onModeSwitch: () => void;
}

export const TimerDisplay: React.FC<TimerDisplayProps> = ({
  mode,
  status,
  timeLeft,
  totalTime,
  onStart,
  onPause,
  onReset,
  onModeSwitch,
}) => {
  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const progress = totalTime > 0 ? (totalTime - timeLeft) / totalTime : 0;
  const isRunning = status === 'running';
  const isPaused = status === 'paused';
  const isIdle = status === 'idle';
  const isCompleted = status === 'completed';

  const getModeColor = () => {
    return mode === 'work' ? COLORS.red500 : COLORS.teal500;
  };

  const getModeBgColor = () => {
    return mode === 'work' ? COLORS.red50 : COLORS.teal50;
  };

  const getModeText = () => {
    return mode === 'work' ? 'WORK TIME' : 'BREAK TIME';
  };

  const getStatusText = () => {
    switch (status) {
      case 'running':
        return 'Running...';
      case 'paused':
        return 'Paused';
      case 'completed':
        return 'Completed!';
      default:
        return 'Ready to start';
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.modeIndicator,
          {
            backgroundColor: getModeBgColor(),
            borderColor: getModeColor(),
            borderWidth: 2,
          }
        ]}
        onPress={onModeSwitch}
        disabled={isRunning}
      >
        <Text style={[styles.modeText, { color: getModeColor() }]}>{getModeText()}</Text>
      </TouchableOpacity>

      <View style={styles.timerContainer}>
        <View style={styles.progressWrapper}>
          <CircularProgress
            size={260}
            strokeWidth={12}
            progress={progress}
            color={getModeColor()}
            backgroundColor={COLORS.purple300}
          />

          <View style={styles.timerContent}>
            <Text style={[
              styles.timerText,
              isCompleted && { color: getModeColor() }
            ]}>
              {formatTime(timeLeft)}
            </Text>
            <Text style={[
              styles.statusText,
              isCompleted && { color: getModeColor(), fontWeight: '700' }
            ]}>
              {getStatusText()}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.controlsContainer}>
        {isIdle || isPaused ? (
          <TouchableOpacity
            style={[styles.controlButton, styles.startButton]}
            onPress={onStart}
            activeOpacity={0.8}
          >
            <Text style={[styles.controlButtonText, styles.startButtonText]}>
              {isIdle ? 'Start' : 'Resume'}
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.controlButton, styles.pauseButton]}
            onPress={onPause}
            activeOpacity={0.8}
          >
            <Text style={[styles.controlButtonText, styles.pauseButtonText]}>Pause</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[styles.controlButton, styles.resetButton]}
          onPress={onReset}
          activeOpacity={0.8}
        >
          <Text style={[styles.controlButtonText, styles.resetButtonText]}>Reset</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.controlButton, styles.switchButton]}
          onPress={onModeSwitch}
          disabled={isRunning}
          activeOpacity={0.8}
        >
          <Text style={[styles.controlButtonText, styles.switchButtonText]}>
            Switch Mode
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.sessionInfo}>
        <Text style={styles.sessionText}>
          Session: {Math.floor(totalTime / 60)} minutes
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-evenly',
    padding: SPACING.md,
  },
  modeIndicator: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    borderRadius: 20,
    marginBottom: SPACING.sm,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  modeText: {
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  progressWrapper: {
    position: 'relative',
    width: 220,
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerContent: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    width: 160,
    height: 160,
    backgroundColor: COLORS.white,
    borderRadius: 80,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 8,
  },
  timerText: {
    fontSize: 42,
    fontWeight: 'bold',
    color: COLORS.gray800,
    letterSpacing: 2,
  },
  statusText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.gray600,
    marginTop: SPACING.xs,
  },
  controlsContainer: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  controlButton: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: 999,
    minWidth: 110,
    alignItems: 'center',
    borderWidth: 0,
  },
  startButton: {
    backgroundColor: COLORS.yellow500,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
  },
  pauseButton: {
    backgroundColor: COLORS.orange500,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
  },
  resetButton: {
    backgroundColor: COLORS.purple500,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
  },
  switchButton: {
    backgroundColor: COLORS.pink100,
    borderColor: COLORS.pink400,
  },
  controlButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  startButtonText: {
    color: '#78350f',
  },
  pauseButtonText: {
    color: COLORS.white,
  },
  resetButtonText: {
    color: COLORS.white,
  },
  switchButtonText: {
    color: COLORS.pink800,
  },
  sessionInfo: {
    backgroundColor: COLORS.white,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sessionText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.gray600,
    fontWeight: '500',
  },
});