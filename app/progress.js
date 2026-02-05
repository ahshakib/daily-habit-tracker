/**
 * Progress Screen
 * Shows weekly progress charts for all habits
 */

import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useHabitStore } from '../services/store';
import WeeklyProgress from '../components/WeeklyProgress';
import { COLORS } from '../constants/colors';

export default function ProgressScreen() {
  const { habits, loadHabits, getStreakInfo } = useHabitStore();

  useEffect(() => {
    loadHabits();
  }, []);

  const renderHabitProgress = (habit) => {
    const streakInfo = getStreakInfo(habit.id);
    
    return (
      <View key={habit.id} style={styles.habitSection}>
        <View style={styles.habitHeader}>
          <View style={styles.habitTitleContainer}>
            {habit.emoji && <Text style={styles.habitEmoji}>{habit.emoji}</Text>}
            <Text style={styles.habitName}>{habit.name}</Text>
          </View>
          {streakInfo.currentStreak > 0 && (
            <View style={styles.streakBadge}>
              <Text style={styles.streakBadgeText}>
                🔥 {streakInfo.currentStreak}
              </Text>
            </View>
          )}
        </View>
        <WeeklyProgress habitId={habit.id} habitColor={habit.color} />
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Progress</Text>
        <Text style={styles.subtitle}>Track your weekly performance</Text>
      </View>

      {/* Progress List */}
      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {habits.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>📊</Text>
            <Text style={styles.emptyTitle}>No progress to show</Text>
            <Text style={styles.emptyText}>
              Create habits to start tracking your progress
            </Text>
          </View>
        ) : (
          habits.map(renderHabitProgress)
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.light.surface,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
    backgroundColor: COLORS.light.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.light.border,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.light.text,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.light.textSecondary,
    marginTop: 4,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  habitSection: {
    marginBottom: 24,
  },
  habitHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  habitTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  habitEmoji: {
    fontSize: 24,
    marginRight: 8,
  },
  habitName: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.light.text,
    flex: 1,
  },
  streakBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  streakBadgeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#92400E',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.light.text,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.light.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});
