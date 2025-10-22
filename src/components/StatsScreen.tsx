import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { storageService } from '../services/StorageService';
import { DailyStats } from '../types';
import { COLORS, SPACING, FONT_SIZES } from '../utils/constants';

const screenWidth = Dimensions.get('window').width;

type ChartPeriod = '7days' | '14days' | '30days';

const StatsScreen: React.FC = () => {
  const [stats, setStats] = useState<DailyStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<ChartPeriod>('7days');
  const [totalStats, setTotalStats] = useState({
    totalWorkSessions: 0,
    totalBreakSessions: 0,
    totalWorkMinutes: 0,
    totalBreakMinutes: 0,
  });

  useEffect(() => {
    loadStats();
  }, [period]);

  const loadStats = async () => {
    setLoading(true);
    try {
      const days = period === '7days' ? 7 : period === '14days' ? 14 : 30;
      const weeklyStats = await storageService.getWeeklyStats(days);
      setStats(weeklyStats);

      // Calculate totals
      const totals = weeklyStats.reduce(
        (acc, day) => ({
          totalWorkSessions: acc.totalWorkSessions + day.workSessions,
          totalBreakSessions: acc.totalBreakSessions + day.breakSessions,
          totalWorkMinutes: acc.totalWorkMinutes + day.totalWorkTime,
          totalBreakMinutes: acc.totalBreakMinutes + day.totalBreakTime,
        }),
        {
          totalWorkSessions: 0,
          totalBreakSessions: 0,
          totalWorkMinutes: 0,
          totalBreakMinutes: 0,
        }
      );
      setTotalStats(totals);
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.getMonth() + 1;
    return `${day}/${month}`;
  };

  const chartConfig = {
    backgroundColor: COLORS.white,
    backgroundGradientFrom: COLORS.purple50,
    backgroundGradientTo: COLORS.purple50,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(99, 13, 180, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(55, 65, 81, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: COLORS.red500,
    },
  };

  const workSessionsData = {
    labels: stats.map(s => formatDate(s.date)),
    datasets: [
      {
        data: stats.map(s => s.workSessions),
        color: (opacity = 1) => `rgba(99, 13, 180, ${opacity})`, // Purple
        strokeWidth: 3,
      },
    ],
    legend: ['Phiên làm việc'],
  };

  const timeComparisonData = {
    labels: stats.map(s => formatDate(s.date)),
    datasets: [
      {
        data: stats.map(s => s.totalWorkTime),
      },
    ],
    legend: ['Phút làm việc'],
  };

  const getPeriodLabel = () => {
    switch (period) {
      case '7days':
        return '7 ngày';
      case '14days':
        return '14 ngày';
      case '30days':
        return '30 ngày';
      default:
        return '7 ngày';
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.red500} />
        <Text style={styles.loadingText}>Đang tải thống kê...</Text>
      </View>
    );
  }

  const hasData = stats.some(s => s.workSessions > 0 || s.breakSessions > 0);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Period Selector */}
      <View style={styles.periodSelector}>
        <TouchableOpacity
          style={[styles.periodButton, period === '7days' && styles.periodButtonActive]}
          onPress={() => setPeriod('7days')}
        >
          <Text style={[styles.periodButtonText, period === '7days' && styles.periodButtonTextActive]}>
            7 ngày
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.periodButton, period === '14days' && styles.periodButtonActive]}
          onPress={() => setPeriod('14days')}
        >
          <Text style={[styles.periodButtonText, period === '14days' && styles.periodButtonTextActive]}>
            14 ngày
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.periodButton, period === '30days' && styles.periodButtonActive]}
          onPress={() => setPeriod('30days')}
        >
          <Text style={[styles.periodButtonText, period === '30days' && styles.periodButtonTextActive]}>
            30 ngày
          </Text>
        </TouchableOpacity>
      </View>

      {!hasData ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Chưa có dữ liệu thống kê</Text>
          <Text style={styles.emptyText}>
            Hoàn thành các phiên làm việc để xem thống kê chi tiết
          </Text>
        </View>
      ) : (
        <>
          {/* Summary Cards */}
          <View style={styles.summaryContainer}>
            <View style={[styles.summaryCard, styles.workCard]}>
              <Text style={styles.summaryLabel}>Tổng phiên làm việc</Text>
              <Text style={styles.summaryValue}>{totalStats.totalWorkSessions}</Text>
              <Text style={styles.summarySubtext}>
                {totalStats.totalWorkMinutes} phút
              </Text>
            </View>
            <View style={[styles.summaryCard, styles.breakCard]}>
              <Text style={styles.summaryLabel}>Tổng phiên nghỉ ngơi</Text>
              <Text style={styles.summaryValue}>{totalStats.totalBreakSessions}</Text>
              <Text style={styles.summarySubtext}>
                {totalStats.totalBreakMinutes} phút
              </Text>
            </View>
          </View>

          <View style={styles.chartContainer}>
            <Text style={styles.chartTitle}>Số phiên làm việc ({getPeriodLabel()})</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={true}
              contentContainerStyle={styles.chartScrollContent}
            >
              <LineChart
                data={workSessionsData}
                width={Math.max(screenWidth - SPACING.md * 2, stats.length * 50)}
                height={200}
                chartConfig={chartConfig}
                bezier
                style={styles.chart}
                withInnerLines={false}
                withOuterLines={true}
                withVerticalLines={false}
                withHorizontalLines={true}
              />
            </ScrollView>
          </View>

          <View style={styles.chartContainer}>
            <Text style={styles.chartTitle}>Thời gian làm việc (phút)</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={true}
              contentContainerStyle={styles.chartScrollContent}
            >
              <BarChart
                data={timeComparisonData}
                width={Math.max(screenWidth - SPACING.md * 2, stats.length * 50)}
                height={200}
                yAxisLabel=""
                yAxisSuffix=""
                chartConfig={{
                  ...chartConfig,
                  barPercentage: 0.7,
                }}
                style={styles.chart}
                withInnerLines={false}
                showValuesOnTopOfBars
                fromZero
              />
            </ScrollView>
          </View>

          <View style={styles.averageContainer}>
            <Text style={styles.averageTitle}>Trung bình mỗi ngày</Text>
            <View style={styles.averageRow}>
              <Text style={styles.averageLabel}>Phiên làm việc:</Text>
              <Text style={styles.averageValue}>
                {(totalStats.totalWorkSessions / stats.length).toFixed(1)} phiên
              </Text>
            </View>
            <View style={styles.averageRow}>
              <Text style={styles.averageLabel}>Thời gian làm việc:</Text>
              <Text style={styles.averageValue}>
                {(totalStats.totalWorkMinutes / stats.length).toFixed(0)} phút
              </Text>
            </View>
          </View>
        </>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.purple50,
  },
  contentContainer: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl * 2,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.purple50,
  },
  loadingText: {
    marginTop: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.gray600,
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: SPACING.xs,
    marginBottom: SPACING.lg,
    shadowColor: COLORS.gray800,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  periodButton: {
    flex: 1,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: 8,
    alignItems: 'center',
  },
  periodButtonActive: {
    backgroundColor: COLORS.red500,
  },
  periodButtonText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.gray600,
  },
  periodButtonTextActive: {
    color: COLORS.white,
  },
  summaryContainer: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  summaryCard: {
    flex: 1,
    padding: SPACING.md,
    borderRadius: 12,
    shadowColor: COLORS.gray800,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  workCard: {
    backgroundColor: COLORS.red50,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.red500,
  },
  breakCard: {
    backgroundColor: COLORS.teal50,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.teal500,
  },
  summaryLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.gray600,
    marginBottom: SPACING.xs,
  },
  summaryValue: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.gray800,
    marginBottom: SPACING.xs,
  },
  summarySubtext: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.gray600,
  },
  chartContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.lg,
    shadowColor: COLORS.gray800,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chartTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
    color: COLORS.gray800,
    marginBottom: SPACING.sm,
  },
  chartScrollContent: {
    paddingRight: SPACING.md,
  },
  chart: {
    borderRadius: 12,
  },
  averageContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: SPACING.lg,
    shadowColor: COLORS.gray800,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  averageTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.gray800,
    marginBottom: SPACING.md,
  },
  averageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.purple50,
  },
  averageLabel: {
    fontSize: FONT_SIZES.md,
    color: COLORS.gray600,
  },
  averageValue: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.red500,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xl * 3,
  },
  emptyTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.gray800,
    marginBottom: SPACING.sm,
  },
  emptyText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.gray600,
    textAlign: 'center',
    paddingHorizontal: SPACING.xl,
  },
});

export default StatsScreen;
