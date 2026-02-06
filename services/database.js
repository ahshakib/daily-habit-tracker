/**
 * Database service for habit tracking
 * Uses SQLite for offline-first data storage
 * 
 * Features:
 * - Habit goal types (boolean, count, time)
 * - Daily notes on habit completions
 * - Smart reminders
 * - Streak freezes
 */

import * as SQLite from 'expo-sqlite';
import { STATUS } from '../constants/colors';

// Initialize database connection
const db = SQLite.openDatabaseSync('habits.db');

/**
 * Check if a column exists in a table
 */
const columnExists = (tableName, columnName) => {
  try {
    const result = db.getAllSync(`PRAGMA table_info(${tableName})`);
    return result.some(col => col.name === columnName);
  } catch (error) {
    return false;
  }
};

/**
 * Run database migrations for new columns
 */
const runMigrations = () => {
  try {
    // Migrations for habits table
    if (!columnExists('habits', 'goalType')) {
      db.execSync(`ALTER TABLE habits ADD COLUMN goalType TEXT DEFAULT 'boolean'`);
      console.log('✅ Migration: Added goalType column');
    }
    
    if (!columnExists('habits', 'goalTarget')) {
      db.execSync(`ALTER TABLE habits ADD COLUMN goalTarget INTEGER DEFAULT 1`);
      console.log('✅ Migration: Added goalTarget column');
    }
    
    if (!columnExists('habits', 'reminderTime')) {
      db.execSync(`ALTER TABLE habits ADD COLUMN reminderTime TEXT`);
      console.log('✅ Migration: Added reminderTime column');
    }
    
    if (!columnExists('habits', 'reminderEnabled')) {
      db.execSync(`ALTER TABLE habits ADD COLUMN reminderEnabled INTEGER DEFAULT 0`);
      console.log('✅ Migration: Added reminderEnabled column');
    }
    
    if (!columnExists('habits', 'streakFreezeCount')) {
      db.execSync(`ALTER TABLE habits ADD COLUMN streakFreezeCount INTEGER DEFAULT 2`);
      console.log('✅ Migration: Added streakFreezeCount column');
    }

    // Migrations for habit_logs table
    if (!columnExists('habit_logs', 'value')) {
      db.execSync(`ALTER TABLE habit_logs ADD COLUMN value INTEGER DEFAULT 1`);
      console.log('✅ Migration: Added value column to habit_logs');
    }
    
    if (!columnExists('habit_logs', 'note')) {
      db.execSync(`ALTER TABLE habit_logs ADD COLUMN note TEXT`);
      console.log('✅ Migration: Added note column to habit_logs');
    }

  } catch (error) {
    console.error('❌ Error running migrations:', error);
  }
};

/**
 * Initialize database tables
 * Creates habits, habit_logs, and streak_freezes tables with proper constraints
 */
export const initDatabase = () => {
  try {
    // Create Habit table with all columns
    db.execSync(`
      CREATE TABLE IF NOT EXISTS habits (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        emoji TEXT,
        color TEXT NOT NULL DEFAULT '#3B82F6',
        createdAt TEXT NOT NULL,
        goalType TEXT DEFAULT 'boolean',
        goalTarget INTEGER DEFAULT 1,
        reminderTime TEXT,
        reminderEnabled INTEGER DEFAULT 0,
        streakFreezeCount INTEGER DEFAULT 2
      );
    `);

    // Create HabitLog table with value and note columns
    db.execSync(`
      CREATE TABLE IF NOT EXISTS habit_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        habitId INTEGER NOT NULL,
        date TEXT NOT NULL,
        status TEXT NOT NULL CHECK(status IN ('DONE', 'MISSED')),
        value INTEGER DEFAULT 1,
        note TEXT,
        FOREIGN KEY (habitId) REFERENCES habits(id) ON DELETE CASCADE,
        UNIQUE(habitId, date)
      );
    `);

    // Create Streak Freezes table
    db.execSync(`
      CREATE TABLE IF NOT EXISTS streak_freezes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        habitId INTEGER NOT NULL,
        usedAt TEXT NOT NULL,
        month TEXT NOT NULL,
        FOREIGN KEY (habitId) REFERENCES habits(id) ON DELETE CASCADE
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

    db.execSync(`
      CREATE INDEX IF NOT EXISTS idx_streak_freezes_habitId 
      ON streak_freezes(habitId);
    `);

    // Run migrations for existing databases
    runMigrations();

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
 * @param {string} goalType - 'boolean', 'count', or 'time'
 * @param {number} goalTarget - Target value for count/time habits
 * @param {string|null} reminderTime - HH:MM format
 * @param {boolean} reminderEnabled - Whether reminder is enabled
 * @returns {number} ID of created habit
 */
export const createHabit = (
  name, 
  emoji = null, 
  color = '#3B82F6',
  goalType = 'boolean',
  goalTarget = 1,
  reminderTime = null,
  reminderEnabled = false
) => {
  try {
    if (!name || !name.trim()) {
      throw new Error('Habit name is required');
    }

    const result = db.runSync(
      `INSERT INTO habits (name, emoji, color, createdAt, goalType, goalTarget, reminderTime, reminderEnabled) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [name.trim(), emoji, color, new Date().toISOString(), goalType, goalTarget, reminderTime, reminderEnabled ? 1 : 0]
    );
    
    console.log('✅ Habit created:', { id: result.lastInsertRowId, name, goalType, goalTarget });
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
 * @param {string} goalType - 'boolean', 'count', or 'time'
 * @param {number} goalTarget - Target value for count/time habits
 * @param {string|null} reminderTime - HH:MM format
 * @param {boolean} reminderEnabled - Whether reminder is enabled
 */
export const updateHabit = (
  id, 
  name, 
  emoji, 
  color,
  goalType = 'boolean',
  goalTarget = 1,
  reminderTime = null,
  reminderEnabled = false
) => {
  try {
    if (!name || !name.trim()) {
      throw new Error('Habit name is required');
    }

    db.runSync(
      `UPDATE habits SET name = ?, emoji = ?, color = ?, goalType = ?, goalTarget = ?, reminderTime = ?, reminderEnabled = ? 
       WHERE id = ?`,
      [name.trim(), emoji, color, goalType, goalTarget, reminderTime, reminderEnabled ? 1 : 0, id]
    );
    
    console.log('✅ Habit updated:', { id, name, goalType, goalTarget });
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
 * @param {number} value - Value achieved (for count/time habits)
 * @param {string|null} note - Optional reflection note
 */
export const logHabitStatus = (habitId, date, status, value = 1, note = null) => {
  try {
    if (![STATUS.DONE, STATUS.MISSED].includes(status)) {
      throw new Error('Invalid status. Must be DONE or MISSED');
    }

    db.runSync(
      'INSERT OR REPLACE INTO habit_logs (habitId, date, status, value, note) VALUES (?, ?, ?, ?, ?)',
      [habitId, date, status, value, note]
    );
    
    console.log('✅ Habit logged:', { habitId, date, status, value });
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

// ============================================================
// STREAK FREEZE OPERATIONS
// ============================================================

/**
 * Use a streak freeze for a habit
 * @param {number} habitId - Habit ID
 * @returns {boolean} Whether freeze was successfully used
 */
export const useStreakFreeze = (habitId) => {
  try {
    const today = new Date();
    const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
    
    // Check available freezes for this month
    const usedFreezes = db.getAllSync(
      'SELECT * FROM streak_freezes WHERE habitId = ? AND month = ?',
      [habitId, currentMonth]
    );
    
    const habit = db.getFirstSync('SELECT streakFreezeCount FROM habits WHERE id = ?', [habitId]);
    const maxFreezes = habit?.streakFreezeCount || 2;
    
    if (usedFreezes.length >= maxFreezes) {
      console.log('❄️ No freezes available for this month');
      return false;
    }
    
    // Record the freeze usage
    db.runSync(
      'INSERT INTO streak_freezes (habitId, usedAt, month) VALUES (?, ?, ?)',
      [habitId, today.toISOString(), currentMonth]
    );
    
    // Mark yesterday as DONE to preserve streak
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    
    db.runSync(
      'INSERT OR REPLACE INTO habit_logs (habitId, date, status, value, note) VALUES (?, ?, ?, ?, ?)',
      [habitId, yesterdayStr, STATUS.DONE, 0, '❄️ Streak Freeze Used']
    );
    
    console.log('✅ Streak freeze used:', { habitId, month: currentMonth });
    return true;
  } catch (error) {
    console.error('❌ Error using streak freeze:', error);
    return false;
  }
};

/**
 * Get available streak freezes for a habit in current month
 * @param {number} habitId - Habit ID  
 * @returns {Object} Object with used and available freezes
 */
export const getAvailableFreezes = (habitId) => {
  try {
    const today = new Date();
    const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
    
    const usedFreezes = db.getAllSync(
      'SELECT * FROM streak_freezes WHERE habitId = ? AND month = ?',
      [habitId, currentMonth]
    );
    
    const habit = db.getFirstSync('SELECT streakFreezeCount FROM habits WHERE id = ?', [habitId]);
    const maxFreezes = habit?.streakFreezeCount || 2;
    
    return {
      used: usedFreezes.length,
      available: Math.max(0, maxFreezes - usedFreezes.length),
      total: maxFreezes
    };
  } catch (error) {
    console.error('❌ Error getting available freezes:', error);
    return { used: 0, available: 2, total: 2 };
  }
};

// ============================================================
// NOTE OPERATIONS
// ============================================================

/**
 * Update note for a habit log
 * @param {number} habitId - Habit ID
 * @param {string} date - Date in yyyy-mm-dd format
 * @param {string} note - The note text
 */
export const updateHabitNote = (habitId, date, note) => {
  try {
    const existingLog = db.getFirstSync(
      'SELECT * FROM habit_logs WHERE habitId = ? AND date = ?',
      [habitId, date]
    );
    
    if (existingLog) {
      db.runSync(
        'UPDATE habit_logs SET note = ? WHERE habitId = ? AND date = ?',
        [note, habitId, date]
      );
    } else {
      // Create a new log entry with the note
      db.runSync(
        'INSERT INTO habit_logs (habitId, date, status, value, note) VALUES (?, ?, ?, ?, ?)',
        [habitId, date, STATUS.DONE, 1, note]
      );
    }
    
    console.log('✅ Note updated:', { habitId, date });
  } catch (error) {
    console.error('❌ Error updating note:', error);
    throw error;
  }
};

// ============================================================
// CONSISTENCY SCORE OPERATIONS
// ============================================================

/**
 * Calculate consistency score for a habit over a period
 * @param {number} habitId - Habit ID
 * @param {number} days - Number of days to calculate (default 7 for weekly)
 * @returns {Object} Object with score percentage and completion details
 */
export const calculateConsistencyScore = (habitId, days = 7) => {
  try {
    const today = new Date();
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - (days - 1));
    
    const start = startDate.toISOString().split('T')[0];
    const end = today.toISOString().split('T')[0];
    
    const logs = db.getAllSync(
      `SELECT * FROM habit_logs WHERE habitId = ? AND date >= ? AND date <= ? AND status = ?`,
      [habitId, start, end, STATUS.DONE]
    );
    
    const completedDays = logs.length;
    const score = Math.round((completedDays / days) * 100);
    
    return {
      score,
      completedDays,
      totalDays: days,
      period: days === 7 ? 'weekly' : days === 30 ? 'monthly' : `${days} days`
    };
  } catch (error) {
    console.error('❌ Error calculating consistency score:', error);
    return { score: 0, completedDays: 0, totalDays: days, period: 'weekly' };
  }
};

/**
 * Get overall consistency score across all habits
 * @param {number} days - Number of days to calculate
 * @returns {Object} Object with overall score and per-habit scores
 */
export const getOverallConsistency = (days = 7) => {
  try {
    const habits = getAllHabits();
    if (habits.length === 0) {
      return { overallScore: 0, habitScores: [] };
    }
    
    const habitScores = habits.map(habit => ({
      habitId: habit.id,
      habitName: habit.name,
      ...calculateConsistencyScore(habit.id, days)
    }));
    
    const totalScore = habitScores.reduce((sum, h) => sum + h.score, 0);
    const overallScore = Math.round(totalScore / habitScores.length);
    
    return { overallScore, habitScores };
  } catch (error) {
    console.error('❌ Error calculating overall consistency:', error);
    return { overallScore: 0, habitScores: [] };
  }
};

export default db;
