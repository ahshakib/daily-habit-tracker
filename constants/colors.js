/**
 * Color palette and theme configuration
 * Design System: Premium & Soft
 */

export const COLORS = {
  // Primary Brand Colors (Green Gradient Base)
  primary: '#22C55E', // Main Success/Action
  primaryDark: '#16A34A', // Gradient End / Pressed State
  
  // Neutral Surface Colors
  background: '#F9FAFB', // Soft off-white
  card: '#FFFFFF', // Pure white
  
  // Text Colors
  text: '#0F172A', // Deep Navy/Black (Primary)
  textSecondary: '#64748B', // Slate Grey (Secondary)
  textTertiary: '#94A3B8', // Lighter Grey (Meta)
  
  // UI Colors
  border: '#E2E8F0', // Soft Divider
  overlay: 'rgba(15, 23, 42, 0.4)', // Modal Backdrop
  
  // Functional Colors
  success: '#22C55E',
  error: '#EF4444',
  warning: '#F59E0B',
  
  // Habit Accent Colors (One per habit)
  habitColors: [
    '#3B82F6', // Blue
    '#8B5CF6', // Violet
    '#F59E0B', // Amber
    '#14B8A6', // Teal
    '#EC4899', // Pink
    '#6366F1', // Indigo
    '#84CC16', // Lime
    '#F43F5E', // Rose
  ],
  
  // Theme Objects (Maintaining structure for existing code compatibility where possible)
  light: {
    background: '#F9FAFB',
    surface: '#FFFFFF',
    card: '#FFFFFF',
    text: '#0F172A',
    textSecondary: '#64748B',
    border: '#E2E8F0',
    success: '#22C55E',
    error: '#EF4444',
    warning: '#F59E0B',
    inactive: '#94A3B8',
  }
};

/**
 * Gradient Definitions
 * Usage: ['#start', '#end']
 */
export const GRADIENTS = {
  primary: ['#22C55E', '#16A34A'], // Green Success Gradient
  fab: ['#22C55E', '#15803D'],     // Slightly deeper for FAB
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
 * Goal types for habits
 */
export const GOAL_TYPES = {
  BOOLEAN: 'boolean',  // Simple yes/no check-in
  COUNT: 'count',      // Count-based (e.g., 8 glasses of water)
  TIME: 'time',        // Time-based (e.g., 30 minutes of reading)
};

/**
 * Goal type labels and units for UI
 */
export const GOAL_TYPE_CONFIG = {
  boolean: {
    label: 'Yes / No',
    description: 'Simple check-in',
    icon: '✅',
    unit: null,
  },
  count: {
    label: 'Count',
    description: 'Track a number',
    icon: '🔢',
    unit: 'times',
    placeholder: '8',
  },
  time: {
    label: 'Time',
    description: 'Track duration',
    icon: '⏱️',
    unit: 'minutes',
    placeholder: '30',
  },
};

/**
 * App configuration constants
 */
export const CONFIG = {
  WEEKLY_DAYS: 7,
  MONTHLY_DAYS: 30,
  MIN_HABIT_NAME_LENGTH: 1,
  MAX_HABIT_NAME_LENGTH: 50,
  MAX_NOTE_LENGTH: 200,
  DEFAULT_STREAK_FREEZES: 2,
  DEFAULT_GOAL_TARGET: 1,
};

