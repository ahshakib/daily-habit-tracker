/**
 * Progress Screen
 * Shows weekly progress charts for all habits with premium detailed stats
 */

import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import {
    Platform,
    StatusBar as RNStatusBar,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import WeeklyProgress from '../components/WeeklyProgress';
import { COLORS } from '../constants/colors';
import { useHabitStore } from '../services/store';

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
            <View style={[styles.iconContainer, { backgroundColor: `${habit.color}15` }]}>
               <Text style={styles.habitEmoji}>{habit.emoji || '✨'}</Text>
            </View>
            <View>
              <Text style={styles.habitName}>{habit.name}</Text>
              <Text style={styles.habitConsistency}>Weekly Consistency</Text>
            </View>
          </View>
          {streakInfo.currentStreak > 0 && (
            <View style={styles.streakBadge}>
              <Text style={styles.streakBadgeText}>
                🔥 {streakInfo.currentStreak} day streak
              </Text>
            </View>
          )}
        </View>
        <WeeklyProgress habitId={habit.id} habitColor={habit.color} />
        
        {streakInfo.bestStreak > 0 && (
          <View style={styles.statsRow}>
             <View style={styles.statItem}>
               <Text style={styles.statLabel}>Best Streak</Text>
               <Text style={styles.statValue}>{streakInfo.bestStreak} days</Text>
             </View>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Progress</Text>
        <Text style={styles.subtitle}>Track your consistency</Text>
      </View>

      {/* Progress List */}
      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {habits.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconContainer}>
               <Text style={styles.emptyEmoji}>📊</Text>
            </View>
            <Text style={styles.emptyTitle}>No progress yet</Text>
            <Text style={styles.emptyText}>
              Start tracking habits to see your growth here.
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
    backgroundColor: COLORS.background,
    paddingTop: Platform.OS === 'android' ? RNStatusBar.currentHeight : 0,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
    backgroundColor: COLORS.background,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: COLORS.text,
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    fontWeight: '400',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 24,
    paddingBottom: 40,
  },
  habitSection: {
    marginBottom: 32,
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.02)',
  },
  habitHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  habitTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  habitEmoji: {
    fontSize: 24,
  },
  habitName: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  habitConsistency: {
    fontSize: 12,
    color: COLORS.textTertiary,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  streakBadge: {
    backgroundColor: '#FFF7ED', // Light orange
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FFEDD5',
  },
  streakBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#C2410C', // Dark orange
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  statValue: {
    fontSize: 13,
    color: COLORS.text,
    fontWeight: '700',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  emptyEmoji: {
    fontSize: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 40,
    lineHeight: 24,
  },
});
