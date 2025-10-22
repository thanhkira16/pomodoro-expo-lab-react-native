import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert } from 'react-native';
import { storageService } from '../services/StorageService';
import { COLORS, FONT_SIZES, SPACING } from '../utils/constants';

interface SettingsScreenProps {
  onSettingsChange: (workDuration: number, breakDuration: number) => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({ onSettingsChange }) => {
  const [workDuration, setWorkDuration] = useState('25');
  const [breakDuration, setBreakDuration] = useState('5');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const settings = await storageService.getSettings();
      if (settings) {
        setWorkDuration(settings.workDuration.toString());
        setBreakDuration(settings.breakDuration.toString());
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    const work = parseInt(workDuration);
    const breakTime = parseInt(breakDuration);

    // Validation
    if (isNaN(work) || work < 1 || work > 60) {
      Alert.alert('Lỗi', 'Thời gian làm việc phải từ 1-60 phút');
      return;
    }

    if (isNaN(breakTime) || breakTime < 1 || breakTime > 30) {
      Alert.alert('Lỗi', 'Thời gian nghỉ phải từ 1-30 phút');
      return;
    }

    try {
      await storageService.saveSettings({
        workDuration: work,
        breakDuration: breakTime,
        enableNotifications: true,
        enableHaptics: true,
        enableKeepAwake: true,
      });

      onSettingsChange(work, breakTime);
      Alert.alert('Thành công', 'Đã lưu cài đặt!');
    } catch (error) {
      console.error('Failed to save settings:', error);
      Alert.alert('Lỗi', 'Không thể lưu cài đặt');
    }
  };

  const handleReset = async () => {
    Alert.alert(
      'Xác nhận',
      'Bạn có muốn khôi phục cài đặt mặc định?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Khôi phục',
          onPress: async () => {
            setWorkDuration('25');
            setBreakDuration('5');
            
            await storageService.saveSettings({
              workDuration: 25,
              breakDuration: 5,
              enableNotifications: true,
              enableHaptics: true,
              enableKeepAwake: true,
            });
            
            onSettingsChange(25, 5);
            Alert.alert('Thành công', 'Đã khôi phục cài đặt mặc định!');
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Đang tải...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Cài Đặt</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Thời gian làm việc</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            value={workDuration}
            onChangeText={setWorkDuration}
            keyboardType="number-pad"
            maxLength={2}
            placeholder="25"
          />
          <Text style={styles.unit}>phút</Text>
        </View>
        <Text style={styles.hint}>Từ 1-60 phút</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Thời gian nghỉ</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            value={breakDuration}
            onChangeText={setBreakDuration}
            keyboardType="number-pad"
            maxLength={2}
            placeholder="5"
          />
          <Text style={styles.unit}>phút</Text>
        </View>
        <Text style={styles.hint}>Từ 1-30 phút</Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Lưu Cài Đặt</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
          <Text style={styles.resetButtonText}>Khôi Phục Mặc Định</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.purple50,
    padding: SPACING.lg,
  },
  title: {
    fontSize: FONT_SIZES.xxxl,
    fontWeight: 'bold',
    color: COLORS.gray800,
    marginBottom: SPACING.xl,
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.gray800,
    marginBottom: SPACING.md,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.purple300,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
  },
  input: {
    flex: 1,
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.gray800,
    padding: SPACING.sm,
  },
  unit: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.gray600,
    marginLeft: SPACING.sm,
  },
  hint: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.gray600,
    marginTop: SPACING.xs,
    marginLeft: SPACING.sm,
  },
  buttonContainer: {
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  saveButton: {
    backgroundColor: COLORS.purple500,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.purple600,
  },
  saveButtonText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
  },
  resetButton: {
    backgroundColor: COLORS.pink100,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.pink400,
  },
  resetButtonText: {
    color: COLORS.pink800,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  infoBox: {
    backgroundColor: COLORS.purple50,
    padding: SPACING.lg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.purple300,
  },
  infoTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
    color: COLORS.gray800,
    marginBottom: SPACING.sm,
  },
  infoText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.gray600,
    lineHeight: 20,
    marginBottom: SPACING.xs,
  },
  loadingText: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.gray600,
    textAlign: 'center',
    marginTop: SPACING.xxl,
  },
});
