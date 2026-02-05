# 📱 Daily Habit Tracker

A clean, modern, offline-first React Native habit tracker built with Expo SDK 54.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Expo SDK](https://img.shields.io/badge/Expo-SDK%2054-black.svg)
![React Native](https://img.shields.io/badge/React%20Native-0.76.5-green.svg)

---

## ✨ Features

### 🎯 Habit Management

- Create, edit, and delete habits
- Customize with emojis (30+ options)
- Choose from 8 vibrant colors
- Long-press to edit

### ✅ Daily Check-ins

- Mark habits as completed ✓ or missed ✕
- One check-in per habit per day
- Visual feedback with color coding
- Tap to remove check-ins

### 🔥 Streak Tracking

- Real-time current streak calculation
- Best (longest) streak tracking
- Motivational streak badges
- Reset on missed days

### 📊 Progress Visualization

- 7-day activity bar charts
- Color-coded status (green/gray)
- Weekly overview for all habits
- Streak badges on progress view

### 💾 Offline-First

- SQLite local database
- Works without internet
- Instant app performance
- No data caps or limits

---

## 🛠 Tech Stack

| Technology              | Purpose              |
| ----------------------- | -------------------- |
| **Expo SDK 54**         | Framework & tooling  |
| **React Native 0.76.5** | Cross-platform UI    |
| **Expo Router 5**       | File-based routing   |
| **Expo SQLite 16**      | Local database       |
| **Zustand 5**           | State management     |
| **JavaScript**          | Programming language |

---

## 📦 Installation & Setup

### Prerequisites

```bash
node --version    # v18+ required
npm --version     # v9+ required
```

### Step 1: Install Dependencies

```bash
cd daily-habit-tracker
npm install
```

### Step 2: Start Development Server

```bash
npm start
```

### Step 3: Run on Device

#### Option A: Physical Device

1. Install **Expo Go** app from App Store/Play Store
2. Scan QR code from terminal
3. App will load automatically

#### Option B: Emulator

```bash
npm run android    # Android Studio emulator
npm run ios        # Xcode simulator (macOS only)
```

---

## 📁 Project Structure

```
daily-habit-tracker/
├── app/                      # Expo Router screens
│   ├── _layout.js           # Root layout with tab navigation
│   ├── index.js             # Home screen (habit list)
│   ├── progress.js          # Progress charts screen
│   └── settings.js          # Settings & info screen
├── components/              # Reusable UI components
│   ├── AddEditHabitModal.js # Habit creation/edit modal
│   ├── HabitCard.js         # Daily habit check-in card
│   └── WeeklyProgress.js    # 7-day progress chart
├── constants/               # App constants
│   └── colors.js            # Color palette & emojis
├── services/                # Business logic layer
│   ├── database.js          # SQLite operations
│   └── store.js             # Zustand state management
├── utils/                   # Helper functions
│   └── dateUtils.js         # Date formatting utilities
├── app.json                 # Expo configuration
├── babel.config.js          # Babel configuration
├── package.json             # Dependencies
├── QUICKSTART.md            # Quick start guide
└── README.md                # Project documentation
```

---

## 🗄 Database Schema

### `habits` Table

```sql
CREATE TABLE habits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  emoji TEXT,
  color TEXT NOT NULL DEFAULT '#3B82F6',
  createdAt TEXT NOT NULL
);
```

### `habit_logs` Table

```sql
CREATE TABLE habit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  habitId INTEGER NOT NULL,
  date TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('DONE', 'MISSED')),
  FOREIGN KEY (habitId) REFERENCES habits(id) ON DELETE CASCADE,
  UNIQUE(habitId, date)
);
```

### Indexes (Performance)

```sql
CREATE INDEX idx_habit_logs_habitId ON habit_logs(habitId);
CREATE INDEX idx_habit_logs_date ON habit_logs(date);
```

---

## 🎯 Usage Guide

### Creating a Habit

1. Tap the **+** button on home screen
2. Enter habit name (required, max 50 chars)
3. Select emoji (optional)
4. Choose color (optional)
5. Tap **Create Habit**

### Daily Check-in

1. View today's habits on home screen
2. Tap **✓** to mark completed
3. Tap **✕** to mark missed
4. Tap same button again to remove check-in

### Viewing Progress

1. Navigate to **Progress** tab
2. See 7-day charts for all habits
3. Green bars = completed
4. Gray bars = missed
5. Empty spaces = no check-in

### Editing Habits

1. Long-press habit card on home screen
2. Modify name, emoji, or color
3. Tap **Save Changes**
4. Or tap **Delete** to remove

---

## 🧠 Key Algorithms

### Streak Calculation

```javascript
// Pseudocode
currentStreak = 0
checkDate = today

while (log exists for checkDate) {
  if (log.status === 'DONE') {
    currentStreak++
    checkDate = checkDate - 1 day
  } else {
    break  // Stop at first missed day
  }
}
```

### Date Handling

All dates stored in `yyyy-mm-dd` format for consistency:

```javascript
const today = new Date().toISOString().split("T")[0];
// Returns: "2026-02-05"
```

---

## 🎨 Design System

### Color Palette

- **Primary**: Blue (#3B82F6) - Actions & accents
- **Success**: Green (#10B981) - Completed
- **Error**: Red (#EF4444) - Missed/Delete
- **Surface**: Gray (#F9FAFB) - Background
- **Text**: Dark (#111827) - Primary text

### Typography

- **Headers**: 28px, Bold
- **Body**: 16px, Regular
- **Labels**: 14px, Medium
- **Small**: 12px, Regular

---

## 🚀 Performance Optimizations

1. **Database Indexing** - Fast queries on habitId and date
2. **Lazy Loading** - Components load data on mount
3. **Minimal Re-renders** - Zustand prevents unnecessary updates
4. **Efficient Queries** - Single queries with date ranges
5. **Local Storage** - No network latency

---

## 🧪 Testing

```bash
# Future implementation
npm test              # Run unit tests
npm run test:e2e      # Run E2E tests
npm run test:coverage # Generate coverage report
```

---

## 🐛 Troubleshooting

### "Package cannot be found" Error

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Database Issues

```bash
# Reset database (WARNING: deletes all data)
# Go to Settings > Reset All Data
```

### Metro Bundler Issues

```bash
# Clear Metro cache
npm start -- --reset-cache
```

### Expo Go Version Mismatch

Make sure you're using **Expo Go for SDK 54**. Update from App Store/Play Store if needed.

---

## 📝 Development

### Running in Development

```bash
npm start             # Start with QR code
npm start -- --clear  # Clear cache before starting
```

### Building for Production

```bash
# Android APK
eas build --platform android --profile preview

# iOS IPA
eas build --platform ios --profile preview
```

---

## 🗺 Roadmap

### v1.1 - Enhancements

- [ ] Dark mode support
- [ ] Custom reminder times
- [ ] Habit notes/descriptions
- [ ] Export data to CSV

### v1.2 - Advanced Features

- [ ] Habit categories/tags
- [ ] Custom frequencies (3x/week)
- [ ] Photo attachments
- [ ] Habit templates

### v2.0 - Cloud Features

- [ ] iCloud/Google Drive backup
- [ ] Multi-device sync
- [ ] Share progress images
- [ ] Community challenges

---

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

---

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

---

## 💡 Tips

- **Long-press** habit cards to edit
- **Pull down** on home screen to refresh
- **Tap removed check-ins** to confirm
- **Use emojis** for visual organization
- **Check daily** for best streak results

---

## 📧 Support

For issues or questions:

- Check the [Expo documentation](https://docs.expo.dev)
- Review this README
- Open an issue on GitHub

---

**Built with ❤️ for building better habits**

© 2026 Daily Habit Tracker
