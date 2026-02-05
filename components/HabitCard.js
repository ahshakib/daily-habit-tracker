/**
 * HabitCard Component
 * Displays individual habit with check-in functionality
 */

import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useHabitStore } from '../services/store';
import { getTodayDate } from '../utils/dateUtils';
import { COLORS, STATUS } from '../constants/colors';

export default function HabitCard({ habit, onEdit }) {
  const { logHabit, clearHabitLog, getHabitStatus, getStreakInfo } = useHabitStore();
  const [status, setStatus] = useState(null);
  const [streakInfo, setStreakInfo] = useState({ currentStreak: 0, bestStreak: 0 });
  const today = getTodayDate();

  useEffect(() => {
    loadStatus();
    loadStreak();
  }, [habit.id]);

  const loadStatus = () => {
    const log = getHabitStatus(habit.id, today);
    setStatus(log?.status || null);
  };

  const loadStreak = () => {
    const info = getStreakInfo(habit.id);
    setStreakInfo(info);
  };

  const handleCheckIn = async (newStatus) => {
    try {
      if (status === newStatus) {
        // User clicked same status - confirm removal
        Alert.alert(
          'Remove Check-in',
          'Do you want to remove this check-in?',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Remove',
              style: 'destructive',
              onPress: async () => {
                await clearHabitLog(habit.id, today);
                setStatus(null);
                setTimeout(loadStreak, 100);
              },
            },
          ]
        );
      } else {
        // Log new status
        await logHabit(habit.id, today, newStatus);
        setStatus(newStatus);
        setTimeout(loadStreak, 100);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update habit status');
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.card,
        { borderLeftColor: habit.color || COLORS.habitColors[0] }
      ]}
      onLongPress={onEdit}
      activeOpacity={0.7}
    >
      {/* Habit Info */}
      <View style={styles.habitInfo}>
        {habit.emoji && <Text style={styles.emoji}>{habit.emoji}</Text>}
        <View style={styles.habitDetails}>
          <Text style={styles.habitName} numberOfLines={1}>
            {habit.name}
          </Text>
          {streakInfo.currentStreak > 0 && (
            <Text style={styles.streakText}>
              🔥 {streakInfo.currentStreak} day{streakInfo.currentStreak !== 1 ? 's' : ''}
              {streakInfo.bestStreak > streakInfo.currentStreak &&
                ` • Best: ${streakInfo.bestStreak}`}
            </Text>
          )}
        </View>
      </View>

      {/* Check-in Buttons */}
      <View style={styles.checkButtons}>
        <TouchableOpacity
          style={[
            styles.checkButton,
            styles.doneButton,
            status === STATUS.DONE && styles.doneButtonActive,
          ]}
          onPress={() => handleCheckIn(STATUS.DONE)}
          activeOpacity={0.7}
        >
          <Text style={[
            styles.buttonText,
            status === STATUS.DONE && styles.buttonTextActive
          ]}>
            ✓
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.checkButton,
            styles.missedButton,
            status === STATUS.MISSED && styles.missedButtonActive,
          ]}
          onPress={() => handleCheckIn(STATUS.MISSED)}
          activeOpacity={0.7}
        >
          <Text style={[
            styles.buttonText,
            status === STATUS.MISSED && styles.buttonTextActive
          ]}>
            ✕
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.light.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  habitInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  emoji: {
    fontSize: 32,
    marginRight: 12,
  },
  habitDetails: {
    flex: 1,
  },
  habitName: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.light.text,
    marginBottom: 4,
  },
  streakText: {
    fontSize: 14,
    color: COLORS.light.textSecondary,
  },
  checkButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  checkButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  doneButton: {
    borderColor: COLORS.light.success,
    backgroundColor: '#F0FDF4',
  },
  doneButtonActive: {
    backgroundColor: COLORS.light.success,
  },
  missedButton: {
    borderColor: COLORS.light.border,
    backgroundColor: COLORS.light.surface,
  },
  missedButtonActive: {
    backgroundColor: COLORS.light.inactive,
    borderColor: COLORS.light.inactive,
  },
  buttonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.light.textSecondary,
  },
  buttonTextActive: {
    color: '#FFFFFF',
  },
});
