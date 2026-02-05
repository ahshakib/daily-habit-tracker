/**
 * Home Screen
 * Main screen showing today's habits and check-in functionality
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  RefreshControl,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useHabitStore } from '../services/store';
import { initDatabase } from '../services/database';
import { formatDate, getTodayDate } from '../utils/dateUtils';
import HabitCard from '../components/HabitCard';
import AddEditHabitModal from '../components/AddEditHabitModal';
import { COLORS } from '../constants/colors';

export default function HomeScreen() {
  const { habits, loadHabits, addHabit, editHabit, removeHabit } = useHabitStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedHabit, setSelectedHabit] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      initDatabase();
      await loadHabits();
    } catch (error) {
      console.error('Error initializing app:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadHabits();
    setRefreshing(false);
  };

  const handleAddHabit = () => {
    setSelectedHabit(null);
    setModalVisible(true);
  };

  const handleEditHabit = (habit) => {
    setSelectedHabit(habit);
    setModalVisible(true);
  };

  const handleSaveHabit = async (habitData) => {
    try {
      if (habitData.id) {
        await editHabit(habitData.id, habitData.name, habitData.emoji, habitData.color);
      } else {
        await addHabit(habitData.name, habitData.emoji, habitData.color);
      }
      setModalVisible(false);
    } catch (error) {
      console.error('Error saving habit:', error);
    }
  };

  const handleDeleteHabit = async (id) => {
    try {
      await removeHabit(id);
    } catch (error) {
      console.error('Error deleting habit:', error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Daily Habits</Text>
          <Text style={styles.date}>{formatDate(getTodayDate())}</Text>
        </View>
        {habits.length > 0 && (
          <View style={styles.statsContainer}>
            <Text style={styles.statsText}>{habits.length} habits</Text>
          </View>
        )}
      </View>

      {/* Habits List */}
      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.habitColors[0]}
          />
        }
      >
        {habits.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🎯</Text>
            <Text style={styles.emptyTitle}>No habits yet</Text>
            <Text style={styles.emptyText}>
              Create your first habit to start building consistency
            </Text>
            <TouchableOpacity 
              style={styles.emptyButton}
              onPress={handleAddHabit}
              activeOpacity={0.7}
            >
              <Text style={styles.emptyButtonText}>Create Habit</Text>
            </TouchableOpacity>
          </View>
        ) : (
          habits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              onEdit={() => handleEditHabit(habit)}
            />
          ))
        )}
      </ScrollView>

      {/* Floating Action Button */}
      {habits.length > 0 && (
        <TouchableOpacity
          style={styles.fab}
          onPress={handleAddHabit}
          activeOpacity={0.8}
        >
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      )}

      {/* Add/Edit Modal */}
      <AddEditHabitModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={handleSaveHabit}
        onDelete={handleDeleteHabit}
        habit={selectedHabit}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.light.surface,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
    backgroundColor: COLORS.light.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.light.border,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.light.text,
  },
  date: {
    fontSize: 14,
    color: COLORS.light.textSecondary,
    marginTop: 4,
  },
  statsContainer: {
    backgroundColor: COLORS.light.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statsText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.light.textSecondary,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 100,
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
    marginBottom: 24,
  },
  emptyButton: {
    backgroundColor: COLORS.habitColors[0],
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.habitColors[0],
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  fabText: {
    fontSize: 32,
    color: '#FFFFFF',
    fontWeight: '300',
  },
});
