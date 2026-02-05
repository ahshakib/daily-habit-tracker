/**
 * Database service for habit tracking
 * Uses SQLite for offline-first data storage
 */

import * as SQLite from 'expo-sqlite';
import { STATUS } from '../constants/colors';

// Initialize database connection
const db = SQLite.openDatabaseSync('habits.db');

/**
 * Initialize database tables
 * Creates habits and habit_logs tables with proper constraints
 */
export const initDatabase = () => {
  try {
    // Create Habit table
    db.execSync(`
      CREATE TABLE IF NOT EXISTS habits (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        emoji TEXT,
        color TEXT NOT NULL DEFAULT '#3B82F6',
        createdAt TEXT NOT NULL
      );
    `);

    // Create HabitLog table with composite unique constraint
    db.execSync(`
      CREATE TABLE IF NOT EXISTS habit_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        habitId INTEGER NOT NULL,
        date TEXT NOT NULL,
        status TEXT NOT NULL CHECK(status IN ('DONE', 'MISSED')),
        FOREIGN KEY (habitId) REFERENCES habits(id) ON DELETE CASCADE,
        UNIQUE(habitId, date)
      );
    `);

    // Create indexes for better query performance
    db.execSync(`
      CREATE INDEX IF NOT EXISTS idx_habit_logs_habitId 
      ON habit_logs(habitId);
    `);

    db.execSync(`
      CREATE INDEX IF NOT EXISTS idx_habit_logs_date 
      ON habit_logs(date);
    `);

    console.log('✅ Database initialized successfully');
  } catch (error) {
    console.error('❌ Error initializing database:', error);
    throw error;
  }
};

// ============================================================
// HABIT CRUD OPERATIONS
// ============================================================

/**
 * Create a new habit
 * @param {string} name - Habit name (required)
 * @param {string|null} emoji - Optional emoji icon
 * @param {string} color - Hex color code
 * @returns {number} ID of created habit
 */
export const createHabit = (name, emoji = null, color = '#3B82F6') => {
  try {
    if (!name || !name.trim()) {
      throw new Error('Habit name is required');
    }

    const result = db.runSync(
      'INSERT INTO habits (name, emoji, color, createdAt) VALUES (?, ?, ?, ?)',
      [name.trim(), emoji, color, new Date().toISOString()]
    );
    
    console.log('✅ Habit created:', { id: result.lastInsertRowId, name });
    return result.lastInsertRowId;
  } catch (error) {
    console.error('❌ Error creating habit:', error);
    throw error;
  }
};

/**
 * Get all habits ordered by creation date
 * @returns {Array} Array of habit objects
 */
export const getAllHabits = () => {
  try {
    const habits = db.getAllSync(
      'SELECT * FROM habits ORDER BY createdAt DESC'
    );
    return habits;
  } catch (error) {
    console.error('❌ Error fetching habits:', error);
    return [];
  }
};

/**
 * Get a single habit by ID
 * @param {number} id - Habit ID
 * @returns {Object|null} Habit object or null
 */
export const getHabitById = (id) => {
  try {
    const habit = db.getFirstSync(
      'SELECT * FROM habits WHERE id = ?',
      [id]
    );
    return habit;
  } catch (error) {
    console.error('❌ Error fetching habit:', error);
    return null;
  }
};

/**
 * Update an existing habit
 * @param {number} id - Habit ID
 * @param {string} name - Updated name
 * @param {string|null} emoji - Updated emoji
 * @param {string} color - Updated color
 */
export const updateHabit = (id, name, emoji, color) => {
  try {
    if (!name || !name.trim()) {
      throw new Error('Habit name is required');
    }

    db.runSync(
      'UPDATE habits SET name = ?, emoji = ?, color = ? WHERE id = ?',
      [name.trim(), emoji, color, id]
    );
    
    console.log('✅ Habit updated:', { id, name });
  } catch (error) {
    console.error('❌ Error updating habit:', error);
    throw error;
  }
};

/**
 * Delete a habit and all its logs
 * @param {number} id - Habit ID
 */
export const deleteHabit = (id) => {
  try {
    db.runSync('DELETE FROM habits WHERE id = ?', [id]);
    console.log('✅ Habit deleted:', id);
  } catch (error) {
    console.error('❌ Error deleting habit:', error);
    throw error;
  }
};

// ============================================================
// HABIT LOG OPERATIONS
// ============================================================

/**
 * Log habit status for a specific date
 * @param {number} habitId - Habit ID
 * @param {string} date - Date in yyyy-mm-dd format
 * @param {string} status - 'DONE' or 'MISSED'
 */
export const logHabitStatus = (habitId, date, status) => {
  try {
    if (![STATUS.DONE, STATUS.MISSED].includes(status)) {
      throw new Error('Invalid status. Must be DONE or MISSED');
    }

    db.runSync(
      'INSERT OR REPLACE INTO habit_logs (habitId, date, status) VALUES (?, ?, ?)',
      [habitId, date, status]
    );
    
    console.log('✅ Habit logged:', { habitId, date, status });
  } catch (error) {
    console.error('❌ Error logging habit:', error);
    throw error;
  }
};

/**
 * Remove a habit log entry
 * @param {number} habitId - Habit ID
 * @param {string} date - Date in yyyy-mm-dd format
 */
export const removeHabitLog = (habitId, date) => {
  try {
    db.runSync(
      'DELETE FROM habit_logs WHERE habitId = ? AND date = ?',
      [habitId, date]
    );
    console.log('✅ Habit log removed:', { habitId, date });
  } catch (error) {
    console.error('❌ Error removing habit log:', error);
    throw error;
  }
};

/**
 * Get habit log for a specific date
 * @param {number} habitId - Habit ID
 * @param {string} date - Date in yyyy-mm-dd format
 * @returns {Object|null} Log object or null
 */
export const getHabitLogForDate = (habitId, date) => {
  try {
    const log = db.getFirstSync(
      'SELECT * FROM habit_logs WHERE habitId = ? AND date = ?',
      [habitId, date]
    );
    return log;
  } catch (error) {
    console.error('❌ Error fetching habit log:', error);
    return null;
  }
};

/**
 * Get habit logs within a date range
 * @param {number} habitId - Habit ID
 * @param {string} startDate - Start date (yyyy-mm-dd)
 * @param {string} endDate - End date (yyyy-mm-dd)
 * @returns {Array} Array of log objects
 */
export const getHabitLogsInRange = (habitId, startDate, endDate) => {
  try {
    const logs = db.getAllSync(
      `SELECT * FROM habit_logs 
       WHERE habitId = ? AND date >= ? AND date <= ? 
       ORDER BY date DESC`,
      [habitId, startDate, endDate]
    );
    return logs;
  } catch (error) {
    console.error('❌ Error fetching habit logs:', error);
    return [];
  }
};

/**
 * Get all habit logs for all habits on a specific date
 * @param {string} date - Date in yyyy-mm-dd format
 * @returns {Array} Array of log objects
 */
export const getAllLogsForDate = (date) => {
  try {
    const logs = db.getAllSync(
      'SELECT * FROM habit_logs WHERE date = ?',
      [date]
    );
    return logs;
  } catch (error) {
    console.error('❌ Error fetching logs for date:', error);
    return [];
  }
};

// ============================================================
// STREAK CALCULATION
// ============================================================

/**
 * Calculate current and best streak for a habit
 * @param {number} habitId - Habit ID
 * @returns {Object} Object with currentStreak and bestStreak
 */
export const calculateStreak = (habitId) => {
  try {
    const logs = db.getAllSync(
      'SELECT date, status FROM habit_logs WHERE habitId = ? ORDER BY date DESC',
      [habitId]
    );

    let currentStreak = 0;
    let bestStreak = 0;
    let tempStreak = 0;
    let currentStreakActive = true;

    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    
    // Build a map of all logs for quick lookup
    const logMap = new Map();
    logs.forEach(log => {
      logMap.set(log.date, log.status);
    });

    // Calculate current streak from today backwards
    let checkDate = new Date(today);
    
    while (currentStreakActive) {
      const dateStr = checkDate.toISOString().split('T')[0];
      const status = logMap.get(dateStr);
      
      if (status === STATUS.DONE) {
        currentStreak++;
      } else if (status === STATUS.MISSED) {
        currentStreakActive = false;
      } else if (dateStr < todayStr) {
        // No log for past date means missed
        currentStreakActive = false;
      }
      
      checkDate.setDate(checkDate.getDate() - 1);
      
      // Prevent infinite loop
      if (currentStreak > 365) break;
    }

    // Calculate best streak from all logs
    for (const log of logs.reverse()) {
      if (log.status === STATUS.DONE) {
        tempStreak++;
        bestStreak = Math.max(bestStreak, tempStreak);
      } else {
        tempStreak = 0;
      }
    }

    return { currentStreak, bestStreak };
  } catch (error) {
    console.error('❌ Error calculating streak:', error);
    return { currentStreak: 0, bestStreak: 0 };
  }
};

// ============================================================
// UTILITY OPERATIONS
// ============================================================

/**
 * Reset all data (delete all habits and logs)
 * WARNING: This cannot be undone
 */
export const resetAllData = () => {
  try {
    db.execSync('DELETE FROM habit_logs');
    db.execSync('DELETE FROM habits');
    console.log('✅ All data reset successfully');
  } catch (error) {
    console.error('❌ Error resetting data:', error);
    throw error;
  }
};

/**
 * Get database statistics
 * @returns {Object} Statistics about habits and logs
 */
export const getDatabaseStats = () => {
  try {
    const habitCount = db.getFirstSync('SELECT COUNT(*) as count FROM habits');
    const logCount = db.getFirstSync('SELECT COUNT(*) as count FROM habit_logs');
    
    return {
      totalHabits: habitCount.count,
      totalLogs: logCount.count,
    };
  } catch (error) {
    console.error('❌ Error fetching stats:', error);
    return { totalHabits: 0, totalLogs: 0 };
  }
};

export default db;
