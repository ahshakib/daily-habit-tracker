/**
 * HabitCard Component
 * Displays individual habit with premium styling
 */

import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Alert, Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, GRADIENTS, STATUS } from '../constants/colors';
import { useHabitStore } from '../services/store';
import { getTodayDate } from '../utils/dateUtils';

export default function HabitCard({ habit, onEdit }) {
  const { logHabit, clearHabitLog, getHabitStatus, getStreakInfo } = useHabitStore();
  const [status, setStatus] = useState(null);
  const [streakInfo, setStreakInfo] = useState({ currentStreak: 0, bestStreak: 0 });
  const scaleValue = useRef(new Animated.Value(1)).current;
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

  const onPressIn = () => {
    Animated.spring(scaleValue, {
      toValue: 0.98,
      useNativeDriver: true,
    }).start();
  };

  const onPressOut = () => {
    Animated.spring(scaleValue, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const handleCheckIn = async () => {
    try {
      if (status === STATUS.DONE) {
        // User clicked same status - confirm removal
        Alert.alert(
          'Undo Completion',
          'Mark this habit as incomplete?',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Undo',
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
        // Mark as done
        // Play success animation/haptic here if added
        await logHabit(habit.id, today, STATUS.DONE);
        setStatus(STATUS.DONE);
        setTimeout(loadStreak, 100);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update habit status');
    }
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleValue }] }}>
      <TouchableOpacity
        style={styles.card}
        onLongPress={onEdit}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        activeOpacity={1}
      >
        <View style={styles.contentContainer}>
          {/* Emoji Container */}
          <View style={[styles.emojiContainer, { backgroundColor: `${habit.color}15` }]}>
             <Text style={styles.emoji}>{habit.emoji || '✨'}</Text>
          </View>

          {/* Text Content */}
          <View style={styles.textContainer}>
            <Text style={styles.habitName} numberOfLines={1}>
              {habit.name}
            </Text>
            {streakInfo.currentStreak > 0 ? (
              <Text style={styles.streakText}>
                🔥 {streakInfo.currentStreak} day streak
              </Text>
            ) : (
              <Text style={styles.subtitleText}>Start your streak today</Text>
            )}
          </View>

          {/* Check Button */}
          <TouchableOpacity
            style={styles.checkButtonContainer}
            onPress={handleCheckIn}
            activeOpacity={0.8}
          >
            {status === STATUS.DONE ? (
              <LinearGradient
                colors={GRADIENTS.primary}
                style={styles.checkButton}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.checkIcon}>✓</Text>
              </LinearGradient>
            ) : (
              <View style={[styles.checkButton, styles.checkButtonInactive]}>
                <View style={styles.checkButtonInner} />
              </View>
            )}
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 24,
    elevation: 4,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.02)',
  },
  contentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  emojiContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  emoji: {
    fontSize: 24,
  },
  textContainer: {
    flex: 1,
    marginRight: 12,
  },
  habitName: {
    fontSize: 17,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  streakText: {
    fontSize: 13,
    color: COLORS.warning, // Fire color for streak
    fontWeight: '500',
  },
  subtitleText: {
    fontSize: 13,
    color: COLORS.textTertiary,
  },
  checkButtonContainer: {
    width: 42,
    height: 42,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkButtonInactive: {
    borderWidth: 2,
    borderColor: COLORS.border,
    backgroundColor: 'transparent',
  },
  checkButtonInner: {
    width: 0,
    height: 0,
  },
  checkIcon: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
