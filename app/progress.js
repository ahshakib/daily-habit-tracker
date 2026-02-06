/**
 * Progress Screen
 * Shows weekly progress charts for all habits with premium detailed stats
 * Includes overall consistency score and per-habit analytics
 */

import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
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
import { COLORS, GRADIENTS } from '../constants/colors';
import { useHabitStore } from '../services/store';

export default function ProgressScreen() {
  const { habits, loadHabits, getStreakInfo, getConsistencyScore, getOverallConsistency } = useHabitStore();
  const [weeklyConsistency, setWeeklyConsistency] = useState({ overallScore: 0, habitScores: [] });
  const [monthlyConsistency, setMonthlyConsistency] = useState({ overallScore: 0, habitScores: [] });

  useEffect(() => {
    loadHabits();
  }, []);

  useEffect(() => {
    if (habits.length > 0) {
      setWeeklyConsistency(getOverallConsistency(7));
      setMonthlyConsistency(getOverallConsistency(30));
    }
  }, [habits]);

  const renderConsistencyCard = () => {
    if (habits.length === 0) return null;

    return (
      <View style={styles.consistencyCard}>
        <LinearGradient
          colors={GRADIENTS.primary}
          style={styles.consistencyGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.consistencyTitle}>Your Consistency</Text>
          
          <View style={styles.scoresContainer}>
            {/* Weekly Score */}
            <View style={styles.scoreItem}>
              <Text style={styles.scoreValue}>{weeklyConsistency.overallScore}%</Text>
              <View style={styles.scoreBarContainer}>
                <View 
                  style={[
                    styles.scoreBar, 
                    { width: `${weeklyConsistency.overallScore}%` }
                  ]} 
                />
              </View>
              <Text style={styles.scoreLabel}>This Week</Text>
            </View>

            {/* Divider */}
            <View style={styles.scoreDivider} />

            {/* Monthly Score */}
            <View style={styles.scoreItem}>
              <Text style={styles.scoreValue}>{monthlyConsistency.overallScore}%</Text>
              <View style={styles.scoreBarContainer}>
                <View 
                  style={[
                    styles.scoreBar, 
                    { width: `${monthlyConsistency.overallScore}%` }
                  ]} 
                />
              </View>
              <Text style={styles.scoreLabel}>This Month</Text>
            </View>
          </View>

          {/* Motivational message */}
          <Text style={styles.motivationalText}>
            {weeklyConsistency.overallScore >= 80 
              ? "🔥 You're on fire! Keep it up!"
              : weeklyConsistency.overallScore >= 50
              ? "💪 Good progress! Stay consistent!"
              : weeklyConsistency.overallScore > 0
              ? "🌱 Every step counts. Keep going!"
              : "✨ Start tracking to see your score!"}
          </Text>
        </LinearGradient>
      </View>
    );
  };

  const renderHabitProgress = (habit) => {
    const streakInfo = getStreakInfo(habit.id);
    const weeklyScore = getConsistencyScore(habit.id, 7);
    
    return (
      <View key={habit.id} style={styles.habitSection}>
        <View style={styles.habitHeader}>
          <View style={styles.habitTitleContainer}>
            <View style={[styles.iconContainer, { backgroundColor: `${habit.color}15` }]}>
              <Text style={styles.habitEmoji}>{habit.emoji || '✨'}</Text>
            </View>
            <View style={styles.habitInfo}>
              <Text style={styles.habitName}>{habit.name}</Text>
              <Text style={styles.habitConsistency}>
                {weeklyScore.completedDays}/{weeklyScore.totalDays} days this week
              </Text>
            </View>
          </View>
          
          {/* Consistency Badge */}
          <View style={[
            styles.consistencyBadge,
            { backgroundColor: weeklyScore.score >= 70 ? '#F0FDF4' : weeklyScore.score >= 40 ? '#FFF7ED' : COLORS.card }
          ]}>
            <Text style={[
              styles.consistencyBadgeText,
              { color: weeklyScore.score >= 70 ? '#15803D' : weeklyScore.score >= 40 ? '#C2410C' : COLORS.textSecondary }
            ]}>
              {weeklyScore.score}%
            </Text>
          </View>
        </View>

        <WeeklyProgress habitId={habit.id} habitColor={habit.color} />
        
        <View style={styles.statsRow}>
          {streakInfo.currentStreak > 0 && (
            <View style={styles.statItem}>
              <Text style={styles.statEmoji}>🔥</Text>
              <Text style={styles.statLabel}>Current</Text>
              <Text style={styles.statValue}>{streakInfo.currentStreak} days</Text>
            </View>
          )}
          {streakInfo.bestStreak > 0 && (
            <View style={styles.statItem}>
              <Text style={styles.statEmoji}>🏆</Text>
              <Text style={styles.statLabel}>Best</Text>
              <Text style={styles.statValue}>{streakInfo.bestStreak} days</Text>
            </View>
          )}
        </View>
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
          <>
            {/* Overall Consistency Card */}
            {renderConsistencyCard()}
            
            {/* Per-Habit Progress */}
            {habits.map(renderHabitProgress)}
          </>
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
  // Consistency Card Styles
  consistencyCard: {
    marginBottom: 24,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 8,
  },
  consistencyGradient: {
    padding: 24,
  },
  consistencyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 20,
    textAlign: 'center',
  },
  scoresContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scoreItem: {
    flex: 1,
    alignItems: 'center',
  },
  scoreValue: {
    fontSize: 36,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
  },
  scoreBarContainer: {
    width: '80%',
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 8,
  },
  scoreBar: {
    height: '100%',
    backgroundColor: '#fff',
    borderRadius: 3,
  },
  scoreLabel: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '500',
  },
  scoreDivider: {
    width: 1,
    height: 60,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  motivationalText: {
    fontSize: 14,
    color: '#fff',
    textAlign: 'center',
    marginTop: 16,
    fontWeight: '500',
  },
  // Habit Section Styles
  habitSection: {
    marginBottom: 24,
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
    alignItems: 'center',
    marginBottom: 16,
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
  habitInfo: {
    flex: 1,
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
  },
  consistencyBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  consistencyBadgeText: {
    fontSize: 14,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 24,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statEmoji: {
    fontSize: 14,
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
  // Empty State Styles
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
