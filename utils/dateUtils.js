/**
 * Date utility functions for habit tracking
 * All dates are stored and handled in yyyy-mm-dd format
 */

/**
 * Get today's date in yyyy-mm-dd format
 * @returns {string} Date string (e.g., "2026-02-05")
 */
export const getTodayDate = () => {
  return new Date().toISOString().split('T')[0];
};

/**
 * Convert Date object to yyyy-mm-dd string
 * @param {Date} date - Date object to convert
 * @returns {string} Date string
 */
export const getDateString = (date) => {
  return date.toISOString().split('T')[0];
};

/**
 * Format date to readable string
 * @param {string} dateString - Date in yyyy-mm-dd format
 * @returns {string} Formatted date (e.g., "Wednesday, February 5, 2026")
 */
export const formatDate = (dateString) => {
  const date = new Date(dateString + 'T00:00:00');
  const options = { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  };
  return date.toLocaleDateString('en-US', options);
};

/**
 * Check if a date string is today
 * @param {string} dateString - Date in yyyy-mm-dd format
 * @returns {boolean} True if date is today
 */
export const isToday = (dateString) => {
  return dateString === getTodayDate();
};

/**
 * Get short day name from date string
 * @param {string} dateString - Date in yyyy-mm-dd format
 * @returns {string} Day name (e.g., "Mon")
 */
export const getDayName = (dateString) => {
  const date = new Date(dateString + 'T00:00:00');
  return date.toLocaleDateString('en-US', { weekday: 'short' });
};

/**
 * Get last N days including today
 * @param {number} n - Number of days to retrieve
 * @returns {Array} Array of day objects with date, dayName, and dayNumber
 */
export const getLastNDays = (n) => {
  const dates = [];
  const today = new Date();
  
  for (let i = n - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    dates.push({
      date: getDateString(date),
      dayName: date.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNumber: date.getDate(),
    });
  }
  
  return dates;
};

/**
 * Calculate days between two dates
 * @param {string} startDate - Start date in yyyy-mm-dd format
 * @param {string} endDate - End date in yyyy-mm-dd format
 * @returns {number} Number of days between dates
 */
export const daysBetween = (startDate, endDate) => {
  const start = new Date(startDate + 'T00:00:00');
  const end = new Date(endDate + 'T00:00:00');
  const diff = end - start;
  return Math.floor(diff / (1000 * 60 * 60 * 24));
};
