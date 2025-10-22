import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { storageService } from '../services/StorageService';
import { SessionRecord } from '../types';
import { COLORS, FONT_SIZES, SPACING } from '../utils/constants';

export const HistoryScreen: React.FC = () => {
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      const data = await storageService.getSessions();
      // Sort by completedAt descending (newest first)
      const sorted = data.sort((a, b) => 
        new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
      );
      setSessions(sorted);
    } catch (error) {
      console.error('Failed to load sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = async () => {
    try {
      await storageService.clearAllData();
      setSessions([]);
    } catch (error) {
      console.error('Failed to clear history:', error);
    }
  };

  const formatDate = (date: Date) => {
    const d = new Date(date);
    return d.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const formatTime = (date: Date) => {
    const d = new Date(date);
    return d.toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderSession = ({ item }: { item: SessionRecord }) => {
    const isWork = item.mode === 'work';
    const backgroundColor = isWork ? COLORS.red50 : COLORS.teal50;
    const borderColor = isWork ? COLORS.red500 : COLORS.teal500;
    const textColor = isWork ? COLORS.red500 : COLORS.teal500;

    return (
      <View style={[styles.sessionCard, { backgroundColor, borderColor }]}>
        <View style={styles.sessionHeader}>
          <Text style={[styles.sessionMode, { color: textColor }]}>
            {isWork ? 'WORK' : 'BREAK'}
          </Text>
          <Text style={styles.sessionDate}>
            {formatDate(item.completedAt)}
          </Text>
        </View>
        <View style={styles.sessionDetails}>
          <Text style={styles.sessionDuration}>
            {item.duration} phút
          </Text>
          <Text style={styles.sessionTime}>
            {formatTime(item.completedAt)}
          </Text>
        </View>
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>Chưa có lịch sử làm việc</Text>
      <Text style={styles.emptySubtext}>
        Hoàn thành một phiên làm việc để xem lịch sử
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Lịch Sử</Text>
        {sessions.length > 0 && (
          <TouchableOpacity onPress={clearHistory} style={styles.clearButton}>
            <Text style={styles.clearButtonText}>Xóa tất cả</Text>
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Đang tải...</Text>
        </View>
      ) : (
        <FlatList
          data={sessions}
          renderItem={renderSession}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={renderEmptyState}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.purple50,
    padding: SPACING.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: FONT_SIZES.xxxl,
    fontWeight: 'bold',
    color: COLORS.gray800,
  },
  clearButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.pink100,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.pink400,
  },
  clearButtonText: {
    color: COLORS.pink800,
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
  },
  listContent: {
    flexGrow: 1,
  },
  sessionCard: {
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.md,
    borderWidth: 2,
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  sessionMode: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
  },
  sessionDate: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.gray600,
  },
  sessionDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sessionDuration: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '600',
    color: COLORS.gray800,
  },
  sessionTime: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.gray600,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
  },
  emptyText: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '600',
    color: COLORS.gray800,
    marginBottom: SPACING.sm,
  },
  emptySubtext: {
    fontSize: FONT_SIZES.md,
    color: COLORS.gray600,
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.gray600,
  },
});
