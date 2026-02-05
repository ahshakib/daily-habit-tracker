/**
 * Color palette and theme configuration
 */
export const COLORS = {
  // Primary habit colors
  habitColors: [
    '#3B82F6', // Blue
    '#10B981', // Green
    '#F59E0B', // Amber
    '#EF4444', // Red
    '#8B5CF6', // Purple
    '#EC4899', // Pink
    '#06B6D4', // Cyan
    '#F97316', // Orange
  ],

  // Light theme colors
  light: {
    background: '#FFFFFF',
    surface: '#F9FAFB',
    card: '#FFFFFF',
    text: '#111827',
    textSecondary: '#6B7280',
    border: '#E5E7EB',
    success: '#10B981',
    error: '#EF4444',
    warning: '#F59E0B',
    inactive: '#9CA3AF',
  },

  // Dark theme colors (future implementation)
  dark: {
    background: '#111827',
    surface: '#1F2937',
    card: '#1F2937',
    text: '#F9FAFB',
    textSecondary: '#9CA3AF',
    border: '#374151',
    success: '#10B981',
    error: '#EF4444',
    warning: '#F59E0B',
    inactive: '#6B7280',
  },
};

/**
 * Available emoji options for habits
 */
export const EMOJIS = [
  '💧', '📖', '🕌', '🏃', '🧘', '💪', '🎯', '✍️',
  '🎨', '🎵', '🌱', '🧠', '❤️', '☕', '🌟', '🔥',
  '📚', '🎓', '💻', '🏋️', '🚴', '🏊', '⚽', '🎮',
  '🍎', '🥗', '💤', '🚶', '🧘‍♀️', '🎸', '📷', '🎬',
];

/**
 * Status types for habit logs
 */
export const STATUS = {
  DONE: 'DONE',
  MISSED: 'MISSED',
};

/**
 * App configuration constants
 */
export const CONFIG = {
  WEEKLY_DAYS: 7,
  MIN_HABIT_NAME_LENGTH: 1,
  MAX_HABIT_NAME_LENGTH: 50,
};
