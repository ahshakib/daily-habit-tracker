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
 * App configuration constants
 */
export const CONFIG = {
  WEEKLY_DAYS: 7,
  MIN_HABIT_NAME_LENGTH: 1,
  MAX_HABIT_NAME_LENGTH: 50,
};
