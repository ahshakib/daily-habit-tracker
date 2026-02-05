/**
 * Settings Screen
 * App settings and information
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  ScrollView,
  Linking,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { resetAllData } from '../services/database';
import { useHabitStore } from '../services/store';
import { COLORS } from '../constants/colors';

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
        <Text style={styles.subtitle}>Manage your app preferences</Text>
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
                <Text style={styles.appIconText}>🎯</Text>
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
          <Text style={styles.sectionTitle}>DATA</Text>
          <TouchableOpacity
            style={styles.dangerButton}
            onPress={handleResetData}
            activeOpacity={0.7}
          >
            <View style={styles.buttonContent}>
              <Text style={styles.buttonIcon}>🗑️</Text>
              <View style={styles.buttonTextContainer}>
                <Text style={styles.dangerButtonText}>Reset All Data</Text>
                <Text style={styles.dangerButtonSubtext}>
                  Delete all habits and progress
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ABOUT</Text>
          <View style={styles.card}>
            <Text style={styles.featureTitle}>Features</Text>
            <Text style={styles.featureItem}>✓ Offline-first architecture</Text>
            <Text style={styles.featureItem}>✓ Daily habit tracking</Text>
            <Text style={styles.featureItem}>✓ Streak calculation</Text>
            <Text style={styles.featureItem}>✓ Weekly progress charts</Text>
            <Text style={styles.featureItem}>✓ Custom colors and emojis</Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Made with ❤️ for building better habits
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
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.light.textSecondary,
    letterSpacing: 1,
    marginBottom: 12,
  },
  card: {
    backgroundColor: COLORS.light.card,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  appHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  appIcon: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: COLORS.habitColors[0],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  appIconText: {
    fontSize: 32,
  },
  appInfo: {
    flex: 1,
  },
  appName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.light.text,
    marginBottom: 4,
  },
  version: {
    fontSize: 14,
    color: COLORS.light.textSecondary,
  },
  description: {
    fontSize: 14,
    color: COLORS.light.textSecondary,
    lineHeight: 20,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  statLabel: {
    fontSize: 16,
    color: COLORS.light.text,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.habitColors[0],
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.light.border,
  },
  dangerButton: {
    backgroundColor: COLORS.light.card,
    borderWidth: 2,
    borderColor: COLORS.light.error,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  buttonIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  buttonTextContainer: {
    flex: 1,
  },
  dangerButtonText: {
    color: COLORS.light.error,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  dangerButtonSubtext: {
    color: COLORS.light.textSecondary,
    fontSize: 12,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.light.text,
    marginBottom: 12,
  },
  featureItem: {
    fontSize: 14,
    color: COLORS.light.textSecondary,
    lineHeight: 24,
  },
  footer: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20,
  },
  footerText: {
    fontSize: 14,
    color: COLORS.light.inactive,
    marginBottom: 8,
  },
  copyright: {
    fontSize: 12,
    color: COLORS.light.inactive,
  },
});
