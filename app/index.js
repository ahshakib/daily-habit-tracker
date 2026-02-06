/**
 * Home Screen
 * Main screen showing today's habits and check-in functionality
 * Design: Premium & Soft
 */

import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
    Platform,
    RefreshControl,
    StatusBar as RNStatusBar,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import AddEditHabitModal from '../components/AddEditHabitModal';
import HabitCard from '../components/HabitCard';
import { COLORS, GRADIENTS } from '../constants/colors';
import { initDatabase } from '../services/database';
import { useHabitStore } from '../services/store';

export default function HomeScreen() {
  const { habits, loadHabits, addHabit, editHabit, removeHabit } = useHabitStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedHabit, setSelectedHabit] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [greeting, setGreeting] = useState('Good morning');

  useEffect(() => {
    initializeApp();
    setGreeting(getTimeBasedGreeting());
  }, []);

  const initializeApp = async () => {
    try {
      initDatabase();
      await loadHabits();
    } catch (error) {
      console.error('Error initializing app:', error);
    }
  };

  const getTimeBasedGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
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
        await editHabit(
          habitData.id, 
          habitData.name, 
          habitData.emoji, 
          habitData.color,
          habitData.goalType,
          habitData.goalTarget
        );
      } else {
        await addHabit(
          habitData.name, 
          habitData.emoji, 
          habitData.color,
          habitData.goalType,
          habitData.goalTarget
        );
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
          <Text style={styles.greeting}>{greeting}</Text>
          <Text style={styles.subtitle}>Build habits, not pressure.</Text>
        </View>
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
            tintColor={COLORS.primary}
          />
        }
      >
        {habits.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconContainer}>
               <Text style={styles.emptyEmoji}>🌱</Text>
            </View>
            <Text style={styles.emptyTitle}>Start your journey</Text>
            <Text style={styles.emptyText}>
              Small steps every day lead to big changes. Create your first habit.
            </Text>
            <TouchableOpacity 
              onPress={handleAddHabit}
              activeOpacity={0.8}
            >
              <LinearGradient
                 colors={GRADIENTS.primary}
                 style={styles.emptyButton}
                 start={{ x: 0, y: 0 }}
                 end={{ x: 1, y: 0 }}
               >
                <Text style={styles.emptyButtonText}>Create Habit</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        ) : (
          habits.map((habit, index) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              index={index}
              onEdit={() => handleEditHabit(habit)}
              onDelete={handleDeleteHabit}
            />
          ))
        )}
      </ScrollView>

      {/* Floating Action Button */}
      {habits.length > 0 && (
        <TouchableOpacity
          style={styles.fabContainer}
          onPress={handleAddHabit}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={GRADIENTS.fab}
            style={styles.fab}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.fabText}>+</Text>
          </LinearGradient>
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
    backgroundColor: COLORS.background,
    paddingTop: Platform.OS === 'android' ? RNStatusBar.currentHeight : 0,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
    backgroundColor: COLORS.background,
  },
  greeting: {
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
    paddingTop: 16,
    paddingBottom: 100,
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
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  emptyEmoji: {
    fontSize: 40,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 32,
    marginBottom: 32,
    lineHeight: 24,
  },
  emptyButton: {
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  emptyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  fabContainer: {
    position: 'absolute',
    bottom: 32,
    right: 24,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  fab: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabText: {
    fontSize: 32,
    color: '#FFFFFF',
    fontWeight: '300',
    marginTop: -2, 
  },
});
