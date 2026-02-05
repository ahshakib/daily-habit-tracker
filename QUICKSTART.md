# 🚀 Quick Start Guide

Get your Daily Habit Tracker running in 5 minutes!

---

## ✅ Step-by-Step Setup

### 1. Extract Project
```bash
# Extract the zip file
# Navigate to the extracted folder
cd daily-habit-tracker
```

### 2. Install Dependencies
```bash
npm install
```

**Expected output:**
```
added 1234 packages in 45s
```

### 3. Start Development Server
```bash
npm start
```

**You should see:**
```
› Metro waiting on exp://192.168.x.x:8081
› Scan the QR code above with Expo Go (Android) or the Camera app (iOS)
```

### 4. Run on Your Device

#### Option A: Android (Recommended)
1. Install **Expo Go** from Google Play Store
2. Open Expo Go app
3. Tap **"Scan QR Code"**
4. Scan the QR code from terminal
5. App loads automatically! 🎉

#### Option B: iOS
1. Install **Expo Go** from App Store
2. Open Camera app
3. Scan QR code from terminal
4. Tap notification to open in Expo Go
5. App loads automatically! 🎉

#### Option C: Android Emulator
```bash
npm run android
```
*(Requires Android Studio with emulator set up)*

#### Option D: iOS Simulator
```bash
npm run ios
```
*(Requires macOS with Xcode installed)*

---

## 🎯 First Steps in the App

### Create Your First Habit
1. App opens to home screen
2. Tap the **blue + button**
3. Enter habit name (e.g., "Drink Water")
4. Select an emoji (💧)
5. Choose a color
6. Tap **"Create Habit"**

### Make Your First Check-in
1. See your new habit card
2. Tap the **✓ button** to mark as completed
3. Watch your streak start! 🔥

### View Your Progress
1. Tap **"Progress"** tab at bottom
2. See your 7-day chart
3. Green bar appears for today!

---

## ⚠️ Common Issues & Fixes

### Issue: "npm: command not found"
**Fix:** Install Node.js from https://nodejs.org

### Issue: "Expo Go version mismatch"
**Fix:** Update Expo Go app from App Store/Play Store

### Issue: "Metro bundler failed to start"
**Fix:** 
```bash
npm start -- --clear
```

### Issue: "Cannot find module"
**Fix:**
```bash
rm -rf node_modules package-lock.json
npm install
```

### Issue: "Network response timed out"
**Fix:** Make sure phone and computer are on same WiFi

---

## 📱 Platform-Specific Tips

### Android
- Use Expo Go for easiest setup
- No cable needed
- Shake device to open dev menu

### iOS
- Camera app can scan QR codes
- Trust developer profile if needed
- Shake device to open dev menu

---

## 🎓 Learn More

- **Expo Docs**: https://docs.expo.dev
- **React Native Docs**: https://reactnative.dev
- **Project README**: See README.md in project folder

---

## 🆘 Need Help?

If you're stuck:
1. Read the error message carefully
2. Check this guide's "Common Issues" section
3. Review the main README.md
4. Check Expo documentation
5. Search for the error on Google/Stack Overflow

---

## 🎉 You're Ready!

Your app should now be running. Start building your habits today!

**Pro Tips:**
- Long-press habit cards to edit them
- Pull down on home screen to refresh
- Check in daily for best streak results
- Customize colors and emojis for organization

Happy habit building! 💪
