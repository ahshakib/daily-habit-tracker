/**
 * Global state management using Zustand
 * Handles habits data and provides actions for components
 */

import { create } from 'zustand';
import {
  getAllHabits,
  createHabit,
  updateHabit,
  deleteHabit,
  logHabitStatus,
  removeHabitLog,
  getHabitLogForDate,
  calculateStreak,
  getHabitLogsInRange,
  getDatabaseStats,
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
   * @returns {number} ID of created habit
   */
  addHabit: async (name, emoji, color) => {
    try {
      const id = createHabit(name, emoji, color);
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
   */
  editHabit: async (id, name, emoji, color) => {
    try {
      updateHabit(id, name, emoji, color);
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
   * Log a habit status for a specific date
   * @param {number} habitId - Habit ID
   * @param {string} date - Date in yyyy-mm-dd format
   * @param {string} status - 'DONE' or 'MISSED'
   */
  logHabit: async (habitId, date, status) => {
    try {
      logHabitStatus(habitId, date, status);
      // No need to reload all habits, just trigger re-render
      set({ habits: get().habits });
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
