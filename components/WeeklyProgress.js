/**
 * WeeklyProgress Component
 * Displays 7-day progress chart for a habit with premium styling
 */

import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, CONFIG, STATUS } from '../constants/colors';
import { useHabitStore } from '../services/store';
import { getLastNDays } from '../utils/dateUtils';

export default function WeeklyProgress({ habitId, habitColor }) {
  const { getWeeklyLogs } = useHabitStore();
  const [weekData, setWeekData] = useState([]);

  useEffect(() => {
    loadWeeklyData();
  }, [habitId]);

  const loadWeeklyData = () => {
    const last7Days = getLastNDays(CONFIG.WEEKLY_DAYS);
    const logs = getWeeklyLogs(habitId, CONFIG.WEEKLY_DAYS);
    
    // Create a map for quick lookup
    const logMap = new Map();
    logs.forEach(log => {
      logMap.set(log.date, log.status);
    });

    // Merge days with their status
    const data = last7Days.map(day => ({
      ...day,
      status: logMap.get(day.date) || null,
    }));

    setWeekData(data);
  };

  const getBarColor = (status) => {
    if (status === STATUS.DONE) {
      return habitColor || COLORS.primary;
    }
    if (status === STATUS.MISSED) {
      return COLORS.textTertiary;
    }
    return COLORS.border;
  };

  const getBarHeight = (status) => {
    if (status === STATUS.DONE) return 50;
    if (status === STATUS.MISSED) return 30; // Shorter for missed
    return 8; // Small dot/bar for empty
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Last 7 Days</Text>
      <View style={styles.chartContainer}>
        {weekData.map((day, index) => (
          <View key={index} style={styles.dayColumn}>
            <View style={styles.barContainer}>
              <View
                style={[
                  styles.bar,
                  {
                    backgroundColor: getBarColor(day.status),
                    height: getBarHeight(day.status),
                    opacity: day.status ? 1 : 0.4,
                  },
                ]}
              />
            </View>
            <Text style={styles.dayLabel}>{day.dayName}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 20,
    marginTop: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 20,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 80,
    marginBottom: 8,
  },
  dayColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  barContainer: {
    height: 60,
    justifyContent: 'flex-end',
    marginBottom: 12,
  },
  bar: {
    width: 12,
    borderRadius: 6,
    minHeight: 8,
  },
  dayLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
});
