/**
 * Settings Screen
 * App settings and information with premium styling
 */

import { StatusBar } from 'expo-status-bar';
import {
    Alert,
    Linking,
    Platform,
    StatusBar as RNStatusBar,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { COLORS } from '../constants/colors';
import { resetAllData } from '../services/database';
import { useHabitStore } from '../services/store';

export default function SettingsScreen() {
  const { loadHabits, getStats } = useHabitStore();
  const stats = getStats();

  const handleResetData = () => {
    Alert.alert(
      'Reset All Data',
      `This will permanently delete all ${stats.totalHabits} habits and ${stats.totalLogs} progress entries. This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            try {
              resetAllData();
              await loadHabits();
              Alert.alert('Success', 'All data has been reset');
            } catch (error) {
              Alert.alert('Error', 'Failed to reset data');
            }
          },
        },
      ]
    );
  };

  const openGitHub = () => {
    Linking.openURL('https://github.com');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>Manage your preferences</Text>
      </View>

      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* App Info Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>APP INFO</Text>
          <View style={styles.card}>
            <View style={styles.appHeader}>
              <View style={styles.appIcon}>
                <Text style={styles.appIconText}>✨</Text>
              </View>
              <View style={styles.appInfo}>
                <Text style={styles.appName}>Daily Habit Tracker</Text>
                <Text style={styles.version}>Version 1.0.0</Text>
              </View>
            </View>
            <Text style={styles.description}>
              Build consistent habits through daily check-ins, streak tracking, and visual progress insights.
            </Text>
          </View>
        </View>

        {/* Statistics Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>STATISTICS</Text>
          <View style={styles.card}>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Total Habits</Text>
              <Text style={styles.statValue}>{stats.totalHabits}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Total Check-ins</Text>
              <Text style={styles.statValue}>{stats.totalLogs}</Text>
            </View>
          </View>
        </View>

        {/* Actions Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>DATA MANAGEMENT</Text>
          <View style={styles.card}>
             <TouchableOpacity
               style={styles.actionRow}
               onPress={handleResetData}
               activeOpacity={0.7}
             >
               <View style={styles.actionIconContainer}>
                  <Text style={styles.actionIcon}>🗑️</Text>
               </View>
               <View style={styles.actionContent}>
                 <Text style={styles.actionTitle}>Reset All Data</Text>
                 <Text style={styles.actionSubtitle}>Delete all habits and history</Text>
               </View>
               <Text style={styles.chevron}>›</Text>
             </TouchableOpacity>
          </View>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>FEATURES</Text>
          <View style={styles.card}>
            <Text style={styles.featureItem}>✓ Offline-first architecture</Text>
            <View style={styles.divider} />
            <Text style={styles.featureItem}>✓ Detailed stats & streaks</Text>
            <View style={styles.divider} />
            <Text style={styles.featureItem}>✓ Premium design system</Text>
            <View style={styles.divider} />
            <Text style={styles.featureItem}>✓ Beautiful charts</Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Designed for focus and clarity
          </Text>
          <Text style={styles.copyright}>
            © 2026 Daily Habit Tracker
          </Text>
        </View>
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
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    letterSpacing: 1.5,
    marginBottom: 16,
    textTransform: 'uppercase',
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.02)',
  },
  appHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  appIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#F0FDF4', // Light green
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  appIconText: {
    fontSize: 28,
  },
  appInfo: {
    flex: 1,
  },
  appName: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 2,
  },
  version: {
    fontSize: 14,
    color: COLORS.textTertiary,
  },
  description: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  statLabel: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '500',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 12,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FEF2F2', // Light red
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  actionIcon: {
    fontSize: 18,
    color: COLORS.error,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.error,
    marginBottom: 2,
  },
  actionSubtitle: {
    fontSize: 12,
    color: COLORS.textTertiary,
  },
  chevron: {
    fontSize: 24,
    color: COLORS.textTertiary,
    fontWeight: '300',
  },
  featureItem: {
    fontSize: 15,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  footer: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 20,
  },
  footerText: {
    fontSize: 14,
    color: COLORS.textTertiary,
    marginBottom: 6,
  },
  copyright: {
    fontSize: 12,
    color: COLORS.textTertiary,
    opacity: 0.7,
  },
});
