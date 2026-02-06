/**
 * HabitCard Component
 * Displays individual habit with premium styling
 * Supports different goal types: boolean, count, and time
 */

import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import {
    Alert,
    Dimensions,
    Modal,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import Animated, {
    FadeInDown,
    useAnimatedStyle,
    useSharedValue,
    withSequence,
    withSpring
} from 'react-native-reanimated';
import { COLORS, GOAL_TYPES, GRADIENTS, STATUS } from '../constants/colors';
import { useHabitStore } from '../services/store';
import { getTodayDate } from '../utils/dateUtils';
import StreakFreezeModal from './StreakFreezeModal';

export default function HabitCard({ habit, onEdit, onDelete, index = 0 }) {
  const menuButtonRef = useRef(null);
  const { logHabit, clearHabitLog, getHabitStatus, getStreakInfo, updateNote, useStreakFreeze, getAvailableFreezes } = useHabitStore();
  const [status, setStatus] = useState(null);
  const [currentValue, setCurrentValue] = useState(0);
  const [currentNote, setCurrentNote] = useState('');
  const [streakInfo, setStreakInfo] = useState({ currentStreak: 0, bestStreak: 0 });
  const [counterModalVisible, setCounterModalVisible] = useState(false);
  const [noteModalVisible, setNoteModalVisible] = useState(false);
  const [streakFreezeModalVisible, setStreakFreezeModalVisible] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const [availableFreezes, setAvailableFreezes] = useState(2);
  const [tempNote, setTempNote] = useState('');
  const menuWidth = 160;
  
  // Animation values
  const scaleValue = useSharedValue(1);
  const checkScale = useSharedValue(1);
  
  const today = getTodayDate();

  const goalType = habit.goalType || GOAL_TYPES.BOOLEAN;
  const goalTarget = habit.goalTarget || 1;

  useEffect(() => {
    loadStatus();
    loadStreak();
  }, [habit.id]);

  const loadStatus = () => {
    const log = getHabitStatus(habit.id, today);
    setStatus(log?.status || null);
    setCurrentValue(log?.value || 0);
    setCurrentNote(log?.note || '');
  };

  const loadStreak = () => {
    const info = getStreakInfo(habit.id);
    setStreakInfo(info);
    
    // Check if user missed yesterday and has a streak to protect
    const freezeInfo = getAvailableFreezes(habit.id);
    setAvailableFreezes(freezeInfo.available);
  };

  const onPressIn = () => {
    scaleValue.value = withSpring(0.98);
  };

  const onPressOut = () => {
    scaleValue.value = withSpring(1);
  };

  const animatedCardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleValue.value }],
  }));

  const animatedCheckStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  const triggerBounce = () => {
    checkScale.value = withSequence(
      withSpring(1.4),
      withSpring(1)
    );
  };
  const handleMenuDelete = () => {
    setMenuVisible(false);
    Alert.alert(
      'Delete Habit',
      'Are you sure you want to delete this habit? All progress will be permanently lost.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDelete?.(habit.id) },
      ]
    );
  };

  const handleMenuEdit = () => {
    setMenuVisible(false);
    if (onEdit) onEdit();
  };

  const handleMenuToggle = () => {
    if (menuVisible) {
      setMenuVisible(false);
      return;
    }
    if (menuButtonRef.current?.measureInWindow) {
      menuButtonRef.current.measureInWindow((x, y, width, height) => {
        setMenuPosition({ x, y, width, height });
        setMenuVisible(true);
      });
    } else {
      setMenuVisible(true);
    }
  };

  const handleMenuClose = () => {
    if (menuVisible) setMenuVisible(false);
  };

  // Handle tap on card based on goal type
  const handleCardPress = () => {
    if (menuVisible) {
      handleMenuClose();
      return;
    }
    if (goalType === GOAL_TYPES.BOOLEAN) {
      handleBooleanCheckIn();
    } else {
      // For count/time habits, open the counter modal
      setCounterModalVisible(true);
    }
  };

  // Boolean habit check-in
  const handleBooleanCheckIn = async () => {
    try {
      if (status === STATUS.DONE) {
        Alert.alert(
          'Undo Completion',
          'Mark this habit as incomplete?',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Undo',
              style: 'destructive',
              onPress: async () => {
                await clearHabitLog(habit.id, today);
                setStatus(null);
                setCurrentValue(0);
                setTimeout(loadStreak, 100);
              },
            },
          ]
        );
      } else {
        triggerBounce();
        await logHabit(habit.id, today, STATUS.DONE, 1, null);
        setStatus(STATUS.DONE);
        setCurrentValue(1);
        setTimeout(loadStreak, 100);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update habit status');
    }
  };

  // Update value for count/time habits
  const handleValueUpdate = async (newValue) => {
    try {
      const value = Math.max(0, newValue);
      setCurrentValue(value);
      
      if (value >= goalTarget) {
        if (!isComplete) triggerBounce();
        await logHabit(habit.id, today, STATUS.DONE, value, currentNote || null);
        setStatus(STATUS.DONE);
      } else if (value > 0) {
        await logHabit(habit.id, today, STATUS.DONE, value, currentNote || null);
        setStatus(STATUS.DONE);
      } else {
        await clearHabitLog(habit.id, today);
        setStatus(null);
      }
      setTimeout(loadStreak, 100);
    } catch (error) {
      Alert.alert('Error', 'Failed to update habit');
    }
  };

  // Open note modal
  const handleOpenNote = () => {
    setTempNote(currentNote);
    setNoteModalVisible(true);
  };

  // Save note
  const handleSaveNote = async () => {
    try {
      await updateNote(habit.id, today, tempNote);
      setCurrentNote(tempNote);
      setNoteModalVisible(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to save note');
    }
  };

  // Use streak freeze
  const handleUseStreakFreeze = async () => {
    try {
      const success = await useStreakFreeze(habit.id);
      if (success) {
        Alert.alert('Success! ❄️', 'Your streak has been preserved!');
        loadStreak();
      } else {
        Alert.alert('No Freezes', 'You have no freeze available this month.');
      }
      setStreakFreezeModalVisible(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to use streak freeze');
    }
  };

  // Calculate progress percentage
  const getProgress = () => {
    if (goalType === GOAL_TYPES.BOOLEAN) {
      return status === STATUS.DONE ? 100 : 0;
    }
    return Math.min(100, Math.round((currentValue / goalTarget) * 100));
  };

  // Get progress text
  const getProgressText = () => {
    if (goalType === GOAL_TYPES.BOOLEAN) {
      return streakInfo.currentStreak > 0 
        ? `🔥 ${streakInfo.currentStreak} day streak`
        : 'Start your streak today';
    }
    if (goalType === GOAL_TYPES.COUNT) {
      return `${currentValue} / ${goalTarget} times`;
    }
    return `${currentValue} / ${goalTarget} min`;
  };

  const progress = getProgress();
  const isComplete = progress >= 100;

  return (
    <>
      <Animated.View 
        entering={FadeInDown.delay(index * 100).springify()}
        style={animatedCardStyle}
      >
        <TouchableOpacity
          style={styles.card}
          onPress={handleCardPress}
          onLongPress={onEdit}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
          activeOpacity={1}
        >
          <View style={styles.contentContainer}>
            {/* Emoji Container */}
            <View style={[styles.emojiContainer, { backgroundColor: `${habit.color}15` }]}>
              <Text style={styles.emoji}>{habit.emoji || '✨'}</Text>
            </View>

            {/* Text Content */}
            <View style={styles.textContainer}>
              <View style={styles.nameRow}>
                <Text style={styles.habitName} numberOfLines={1}>
                  {habit.name}
                </Text>
                {currentNote ? (
                  <TouchableOpacity onPress={handleOpenNote} style={styles.noteIndicator}>
                    <Text style={styles.noteIcon}>📝</Text>
                  </TouchableOpacity>
                ) : null}
                <TouchableOpacity
                  onPress={handleMenuToggle}
                  style={styles.menuButton}
                  activeOpacity={0.7}
                  ref={menuButtonRef}
                >
                  <Text style={styles.menuText}>{'\u2304'}</Text>
                </TouchableOpacity>
              </View>
              <Text style={[
                styles.progressText,
                isComplete && styles.progressTextComplete
              ]}>
                {getProgressText()}
              </Text>
              
              {/* Progress Bar for count/time habits */}
              {goalType !== GOAL_TYPES.BOOLEAN && (
                <View style={styles.progressBarContainer}>
                  <View style={styles.progressBarBg}>
                    <View 
                      style={[
                        styles.progressBarFill,
                        { 
                          width: `${progress}%`,
                          backgroundColor: isComplete ? COLORS.success : habit.color 
                        }
                      ]} 
                    />
                  </View>
                </View>
              )}
            </View>

            {/* Check Button */}
            <TouchableOpacity
              style={styles.checkButtonContainer}
              onPress={handleCardPress}
              activeOpacity={0.8}
            >
              <Animated.View style={animatedCheckStyle}>
                {isComplete ? (
                  <LinearGradient
                    colors={GRADIENTS.primary}
                    style={styles.checkButton}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Text style={styles.checkIcon}>✓</Text>
                  </LinearGradient>
                ) : goalType !== GOAL_TYPES.BOOLEAN && currentValue > 0 ? (
                  <View style={[styles.checkButton, styles.checkButtonPartial, { borderColor: habit.color }]}>
                    <Text style={[styles.partialValue, { color: habit.color }]}>{currentValue}</Text>
                  </View>
                ) : (
                  <View style={[styles.checkButton, styles.checkButtonInactive]}>
                    <View style={styles.checkButtonInner} />
                  </View>
                )}
              </Animated.View>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Animated.View>

      {/* Counter Modal for Count/Time Habits */}
      <Modal
        visible={counterModalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setCounterModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity 
            style={styles.backdrop} 
            activeOpacity={1} 
            onPress={() => setCounterModalVisible(false)} 
          />
          <View style={styles.counterModal}>
            <View style={styles.counterHeader}>
              <Text style={styles.counterEmoji}>{habit.emoji || '✨'}</Text>
              <Text style={styles.counterTitle}>{habit.name}</Text>
              <Text style={styles.counterSubtitle}>
                Target: {goalTarget} {goalType === GOAL_TYPES.TIME ? 'minutes' : 'times'}
              </Text>
            </View>

            <View style={styles.counterValueContainer}>
              <TouchableOpacity 
                style={styles.counterButton}
                onPress={() => handleValueUpdate(currentValue - 1)}
              >
                <Text style={styles.counterButtonText}>−</Text>
              </TouchableOpacity>
              
              <View style={styles.counterValueBox}>
                <Text style={[styles.counterValue, { color: isComplete ? COLORS.success : habit.color }]}>
                  {currentValue}
                </Text>
                <Text style={styles.counterUnit}>
                  / {goalTarget}
                </Text>
              </View>
              
              <TouchableOpacity 
                style={[styles.counterButton, styles.counterButtonAdd]}
                onPress={() => handleValueUpdate(currentValue + 1)}
              >
                <Text style={[styles.counterButtonText, styles.counterButtonTextAdd]}>+</Text>
              </TouchableOpacity>
            </View>

            {/* Quick add buttons */}
            <View style={styles.quickAddContainer}>
              {[1, 5, 10].map((val) => (
                <TouchableOpacity
                  key={val}
                  style={styles.quickAddButton}
                  onPress={() => handleValueUpdate(currentValue + val)}
                >
                  <Text style={styles.quickAddText}>+{val}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Note button */}
            <TouchableOpacity 
              style={styles.addNoteButton}
              onPress={() => {
                setCounterModalVisible(false);
                handleOpenNote();
              }}
            >
              <Text style={styles.addNoteText}>
                {currentNote ? '📝 Edit note' : '📝 Add a note'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.doneButton}
              onPress={() => setCounterModalVisible(false)}
            >
              <Text style={styles.doneButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Note Modal */}
      <Modal
        visible={noteModalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setNoteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity 
            style={styles.backdrop} 
            activeOpacity={1} 
            onPress={() => setNoteModalVisible(false)} 
          />
          <View style={styles.noteModal}>
            <Text style={styles.noteModalTitle}>How did it go? 💭</Text>
            <TextInput
              style={styles.noteInput}
              placeholder="Add your reflection..."
              placeholderTextColor={COLORS.textTertiary}
              value={tempNote}
              onChangeText={setTempNote}
              multiline
              maxLength={200}
            />
            <Text style={styles.charCount}>{tempNote.length}/200</Text>
            <View style={styles.noteButtonsRow}>
              <TouchableOpacity 
                style={styles.noteCancelButton}
                onPress={() => setNoteModalVisible(false)}
              >
                <Text style={styles.noteCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.noteSaveButton}
                onPress={handleSaveNote}
              >
                <LinearGradient
                  colors={GRADIENTS.primary}
                  style={styles.noteSaveGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.noteSaveText}>Save</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Streak Freeze Modal */}
      <StreakFreezeModal
        visible={streakFreezeModalVisible}
        onClose={() => setStreakFreezeModalVisible(false)}
        onUseFreeze={handleUseStreakFreeze}
        habitName={habit.name}
        habitEmoji={habit.emoji}
        availableFreezes={availableFreezes}
        currentStreak={streakInfo.currentStreak}
      />

      {/* Options Dropdown */}
      <Modal
        visible={menuVisible}
        transparent
        animationType="fade"
        onRequestClose={handleMenuClose}
      >
        <TouchableOpacity
          style={styles.menuOverlay}
          activeOpacity={1}
          onPress={handleMenuClose}
        >
          <View
            style={[
              styles.menuDropdown,
              {
                top: menuPosition.y + menuPosition.height + 6,
                left: Math.max(
                  12,
                  Math.min(
                    menuPosition.x - (menuWidth - menuPosition.width),
                    Dimensions.get('window').width - menuWidth - 12
                  )
                ),
                width: menuWidth,
              },
            ]}
          >
            <TouchableOpacity
              style={styles.menuItem}
              onPress={handleMenuEdit}
              activeOpacity={0.8}
            >
              <Text style={styles.menuItemText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.menuItem, styles.menuItemDanger]}
              onPress={handleMenuDelete}
              activeOpacity={0.8}
            >
              <Text style={[styles.menuItemText, styles.menuItemDangerText]}>Delete</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 24,
    elevation: 4,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.02)',
  },
  contentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  emojiContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  emoji: {
    fontSize: 24,
  },
  textContainer: {
    flex: 1,
    marginRight: 12,
    position: 'relative',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  menuButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: COLORS.background,
  },
  menuText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    letterSpacing: 0.5,
  },
  menuOverlay: {
    flex: 1,
  },
  menuDropdown: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.08)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 8,
    zIndex: 10,
    minWidth: 140,
    overflow: 'hidden',
  },
  menuItem: {
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  menuItemText: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  menuItemDanger: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(15, 23, 42, 0.06)',
  },
  menuItemDangerText: {
    color: COLORS.error,
  },
  habitName: {
    fontSize: 17,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
    letterSpacing: -0.3,
    flex: 1,
  },
  noteIndicator: {
    marginBottom: 4,
  },
  noteIcon: {
    fontSize: 14,
  },
  progressText: {
    fontSize: 13,
    color: COLORS.textTertiary,
  },
  progressTextComplete: {
    color: COLORS.success,
    fontWeight: '500',
  },
  progressBarContainer: {
    marginTop: 8,
  },
  progressBarBg: {
    height: 6,
    backgroundColor: COLORS.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  checkButtonContainer: {
    width: 42,
    height: 42,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkButtonInactive: {
    borderWidth: 2,
    borderColor: COLORS.border,
    backgroundColor: 'transparent',
  },
  checkButtonPartial: {
    borderWidth: 2,
    backgroundColor: 'transparent',
  },
  partialValue: {
    fontSize: 12,
    fontWeight: '700',
  },
  checkButtonInner: {
    width: 0,
    height: 0,
  },
  checkIcon: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.overlay,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  counterModal: {
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: 24,
    width: '85%',
    maxWidth: 340,
    alignItems: 'center',
  },
  counterHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  counterEmoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  counterTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
  },
  counterSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  counterValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 20,
  },
  counterButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  counterButtonAdd: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  counterButtonText: {
    fontSize: 28,
    fontWeight: '300',
    color: COLORS.text,
  },
  counterButtonTextAdd: {
    color: '#fff',
  },
  counterValueBox: {
    alignItems: 'center',
  },
  counterValue: {
    fontSize: 48,
    fontWeight: '700',
  },
  counterUnit: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginTop: -4,
  },
  quickAddContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  quickAddButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: COLORS.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickAddText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  addNoteButton: {
    marginBottom: 16,
  },
  addNoteText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '500',
  },
  doneButton: {
    width: '100%',
    paddingVertical: 16,
    backgroundColor: COLORS.background,
    borderRadius: 16,
    alignItems: 'center',
  },
  doneButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  // Note Modal styles
  noteModal: {
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: 24,
    width: '85%',
    maxWidth: 340,
  },
  noteModalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 16,
    textAlign: 'center',
  },
  noteInput: {
    backgroundColor: COLORS.background,
    borderRadius: 16,
    padding: 16,
    fontSize: 16,
    color: COLORS.text,
    minHeight: 100,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  charCount: {
    fontSize: 12,
    color: COLORS.textTertiary,
    textAlign: 'right',
    marginTop: 8,
    marginBottom: 16,
  },
  noteButtonsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  noteCancelButton: {
    flex: 1,
    paddingVertical: 14,
    backgroundColor: COLORS.background,
    borderRadius: 14,
    alignItems: 'center',
  },
  noteCancelText: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  noteSaveButton: {
    flex: 1,
  },
  noteSaveGradient: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  noteSaveText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
