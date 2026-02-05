/**
 * WeeklyProgress Component
 * Displays 7-day progress chart for a habit
 */

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useHabitStore } from '../services/store';
import { getLastNDays } from '../utils/dateUtils';
import { COLORS, STATUS, CONFIG } from '../constants/colors';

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
      return habitColor || COLORS.light.success;
    }
    if (status === STATUS.MISSED) {
      return COLORS.light.inactive;
    }
    return COLORS.light.border;
  };

  const getBarHeight = (status) => {
    if (status === STATUS.DONE) return 60;
    if (status === STATUS.MISSED) return 40;
    return 20;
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
                  },
                ]}
              />
            </View>
            <Text style={styles.dayLabel}>{day.dayName}</Text>
            <Text style={styles.dateLabel}>{day.dayNumber}</Text>
          </View>
        ))}
      </View>
      
      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: habitColor || COLORS.light.success }]} />
          <Text style={styles.legendText}>Completed</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: COLORS.light.inactive }]} />
          <Text style={styles.legendText}>Missed</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.light.card,
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.light.text,
    marginBottom: 16,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 100,
    marginBottom: 16,
  },
  dayColumn: {
    flex: 1,
    alignItems: 'center',
  },
  barContainer: {
    height: 80,
    justifyContent: 'flex-end',
    marginBottom: 8,
  },
  bar: {
    width: 24,
    borderRadius: 4,
    minHeight: 20,
  },
  dayLabel: {
    fontSize: 12,
    color: COLORS.light.textSecondary,
    marginTop: 4,
    fontWeight: '500',
  },
  dateLabel: {
    fontSize: 10,
    color: COLORS.light.inactive,
    marginTop: 2,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginTop: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    fontSize: 12,
    color: COLORS.light.textSecondary,
  },
});
