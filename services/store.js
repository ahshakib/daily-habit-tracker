/**
 * Global state management using Zustand
 * Handles habits data and provides actions for components
 * 
 * Features:
 * - Habit goal types (boolean, count, time)
 * - Daily notes on habit completions
 * - Smart reminders
 * - Streak freezes
 * - Consistency scores
 */

import { create } from 'zustand';
import {
    calculateConsistencyScore,
    calculateStreak,
    createHabit,
    getAvailableFreezes as dbGetAvailableFreezes,
    useStreakFreeze as dbUseStreakFreeze,
    deleteHabit,
    getAllHabits,
    getDatabaseStats,
    getHabitLogForDate,
    getHabitLogsInRange,
    getOverallConsistency,
    logHabitStatus,
    removeHabitLog,
    updateHabit,
    updateHabitNote
} from './database';

export const useHabitStore = create((set, get) => ({
  // ============================================================
  // STATE
  // ============================================================
  habits: [],
  isLoading: false,
  error: null,

  // ============================================================
  // HABIT ACTIONS
  // ============================================================

  /**
   * Load all habits from database
   */
  loadHabits: async () => {
    set({ isLoading: true, error: null });
    try {
      const habits = getAllHabits();
      set({ habits, isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
      console.error('Error loading habits:', error);
    }
  },

  /**
   * Add a new habit
   * @param {string} name - Habit name
   * @param {string|null} emoji - Optional emoji
   * @param {string} color - Hex color code
   * @param {string} goalType - 'boolean', 'count', or 'time'
   * @param {number} goalTarget - Target value for count/time habits
   * @param {string|null} reminderTime - HH:MM format reminder time
   * @param {boolean} reminderEnabled - Whether reminder is enabled
   * @returns {number} ID of created habit
   */
  addHabit: async (name, emoji, color, goalType = 'boolean', goalTarget = 1, reminderTime = null, reminderEnabled = false) => {
    try {
      const id = createHabit(name, emoji, color, goalType, goalTarget, reminderTime, reminderEnabled);
      await get().loadHabits();
      return id;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  /**
   * Update an existing habit
   * @param {number} id - Habit ID
   * @param {string} name - Updated name
   * @param {string|null} emoji - Updated emoji
   * @param {string} color - Updated color
   * @param {string} goalType - 'boolean', 'count', or 'time'
   * @param {number} goalTarget - Target value for count/time habits
   * @param {string|null} reminderTime - HH:MM format reminder time
   * @param {boolean} reminderEnabled - Whether reminder is enabled
   */
  editHabit: async (id, name, emoji, color, goalType = 'boolean', goalTarget = 1, reminderTime = null, reminderEnabled = false) => {
    try {
      updateHabit(id, name, emoji, color, goalType, goalTarget, reminderTime, reminderEnabled);
      await get().loadHabits();
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },



  /**
   * Delete a habit
   * @param {number} id - Habit ID
   */
  removeHabit: async (id) => {
    try {
      deleteHabit(id);
      await get().loadHabits();
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  // ============================================================
  // HABIT LOG ACTIONS
  // ============================================================

  /**
   * Log a habit status for a specific date with optional value and note
   * @param {number} habitId - Habit ID
   * @param {string} date - Date in yyyy-mm-dd format
   * @param {string} status - 'DONE' or 'MISSED'
   * @param {number} value - Value achieved (for count/time habits)
   * @param {string|null} note - Optional reflection note
   */
  logHabit: async (habitId, date, status, value = 1, note = null) => {
    try {
      logHabitStatus(habitId, date, status, value, note);
      // Trigger re-render
      set({ habits: [...get().habits] });
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  /**
   * Remove a habit log entry
   * @param {number} habitId - Habit ID
   * @param {string} date - Date in yyyy-mm-dd format
   */
  clearHabitLog: async (habitId, date) => {
    try {
      removeHabitLog(habitId, date);
      set({ habits: get().habits });
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  /**
   * Get habit status for a specific date
   * @param {number} habitId - Habit ID
   * @param {string} date - Date in yyyy-mm-dd format
   * @returns {Object|null} Log object or null
   */
  getHabitStatus: (habitId, date) => {
    return getHabitLogForDate(habitId, date);
  },

  // ============================================================
  // ANALYTICS ACTIONS
  // ============================================================

  /**
   * Get streak information for a habit
   * @param {number} habitId - Habit ID
   * @returns {Object} Object with currentStreak and bestStreak
   */
  getStreakInfo: (habitId) => {
    return calculateStreak(habitId);
  },

  /**
   * Get weekly logs for a habit
   * @param {number} habitId - Habit ID
   * @param {number} days - Number of days (default 7)
   * @returns {Array} Array of log objects
   */
  getWeeklyLogs: (habitId, days = 7) => {
    const today = new Date();
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - (days - 1));
    
    const start = startDate.toISOString().split('T')[0];
    const end = today.toISOString().split('T')[0];
    
    return getHabitLogsInRange(habitId, start, end);
  },

  /**
   * Get database statistics
   * @returns {Object} Statistics object
   */
  getStats: () => {
    return getDatabaseStats();
  },

  // ============================================================
  // STREAK FREEZE ACTIONS
  // ============================================================

  /**
   * Use a streak freeze for a habit
   * @param {number} habitId - Habit ID
   * @returns {boolean} Whether freeze was successfully used
   */
  useStreakFreeze: async (habitId) => {
    try {
      const success = dbUseStreakFreeze(habitId);
      if (success) {
        set({ habits: [...get().habits] });
      }
      return success;
    } catch (error) {
      set({ error: error.message });
      return false;
    }
  },

  /**
   * Get available streak freezes for a habit
   * @param {number} habitId - Habit ID
   * @returns {Object} Object with used and available freezes
   */
  getAvailableFreezes: (habitId) => {
    return dbGetAvailableFreezes(habitId);
  },

  // ============================================================
  // NOTE ACTIONS
  // ============================================================

  /**
   * Update or add a note for a habit log
   * @param {number} habitId - Habit ID
   * @param {string} date - Date in yyyy-mm-dd format
   * @param {string} note - The note text
   */
  updateNote: async (habitId, date, note) => {
    try {
      updateHabitNote(habitId, date, note);
      set({ habits: [...get().habits] });
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  // ============================================================
  // CONSISTENCY SCORE ACTIONS
  // ============================================================

  /**
   * Get consistency score for a habit
   * @param {number} habitId - Habit ID
   * @param {number} days - Number of days (7 for weekly, 30 for monthly)
   * @returns {Object} Score details
   */
  getConsistencyScore: (habitId, days = 7) => {
    return calculateConsistencyScore(habitId, days);
  },

  /**
   * Get overall consistency across all habits
   * @param {number} days - Number of days
   * @returns {Object} Overall score and per-habit scores
   */
  getOverallConsistency: (days = 7) => {
    return getOverallConsistency(days);
  },

  // ============================================================
  // UTILITY ACTIONS
  // ============================================================

  /**
   * Clear any error messages
   */
  clearError: () => {
    set({ error: null });
  },

  /**
   * Refresh habits data
   */
  refresh: async () => {
    await get().loadHabits();
  },
}));

