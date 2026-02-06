/**
 * AddEditHabitModal Component
 * Modal for creating and editing habits with premium design
 * Supports different goal types: boolean, count, and time
 */

import { useEffect, useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { COLORS, CONFIG, EMOJIS, GOAL_TYPES, GOAL_TYPE_CONFIG, GRADIENTS } from '../constants/colors';
import GradientButton from './GradientButton';

export default function AddEditHabitModal({ 
  visible, 
  onClose, 
  onSave, 
  habit = null, 
  onDelete 
}) {
  const [name, setName] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('✨');
  const [selectedColor, setSelectedColor] = useState(COLORS.habitColors[0]);
  const [goalType, setGoalType] = useState(GOAL_TYPES.BOOLEAN);
  const [goalTarget, setGoalTarget] = useState('1');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (visible) {
      if (habit) {
        setName(habit.name || '');
        setSelectedEmoji(habit.emoji || '✨');
        setSelectedColor(habit.color || COLORS.habitColors[0]);
        setGoalType(habit.goalType || GOAL_TYPES.BOOLEAN);
        setGoalTarget(String(habit.goalTarget || 1));
      } else {
        resetForm();
      }
      setErrors({});
    }
  }, [habit, visible]);

  const resetForm = () => {
    setName('');
    setSelectedEmoji('✨');
    setSelectedColor(COLORS.habitColors[0]);
    setGoalType(GOAL_TYPES.BOOLEAN);
    setGoalTarget('1');
    setErrors({});
  };

  const validateForm = () => {
    const newErrors = {};

    if (!name.trim()) {
      newErrors.name = 'Habit name is required';
    } else if (name.trim().length < CONFIG.MIN_HABIT_NAME_LENGTH) {
      newErrors.name = 'Habit name is too short';
    } else if (name.trim().length > CONFIG.MAX_HABIT_NAME_LENGTH) {
      newErrors.name = 'Habit name is too long';
    }

    if (goalType !== GOAL_TYPES.BOOLEAN) {
      const target = parseInt(goalTarget, 10);
      if (isNaN(target) || target < 1) {
        newErrors.goalTarget = 'Please enter a valid target';
      } else if (target > 1000) {
        newErrors.goalTarget = 'Target cannot exceed 1000';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) {
      return;
    }

    onSave({
      id: habit?.id,
      name: name.trim(),
      emoji: selectedEmoji,
      color: selectedColor,
      goalType,
      goalTarget: goalType === GOAL_TYPES.BOOLEAN ? 1 : parseInt(goalTarget, 10),
    });
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Habit',
      'Are you sure you want to delete this habit? All progress will be permanently lost.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            onDelete(habit.id);
            onClose();
          },
        },
      ]
    );
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const renderGoalTypeButton = (type) => {
    const config = GOAL_TYPE_CONFIG[type];
    const isSelected = goalType === type;
    
    return (
      <TouchableOpacity
        key={type}
        style={[
          styles.goalTypeButton,
          isSelected && styles.goalTypeButtonSelected,
        ]}
        onPress={() => setGoalType(type)}
        activeOpacity={0.7}
      >
        <Text style={styles.goalTypeIcon}>{config.icon}</Text>
        <Text style={[
          styles.goalTypeLabel,
          isSelected && styles.goalTypeLabelSelected,
        ]}>
          {config.label}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleClose}
    >
      <View style={styles.modalOverlay}>
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={handleClose}
        />
        
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <View style={styles.modalContent}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>
                {habit ? 'Edit Habit' : 'New Habit'}
              </Text>
              <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView 
              showsVerticalScrollIndicator={false}
              style={styles.scrollView}
              contentContainerStyle={styles.scrollContent}
            >
              {/* Habit Name Input */}
              <View style={styles.section}>
                <Text style={styles.label}>Name</Text>
                <TextInput
                  style={[
                    styles.input,
                    errors.name && styles.inputError,
                    { borderColor: name ? COLORS.primary : COLORS.border }
                  ]}
                  placeholder="e.g., Drink 8 glasses of water"
                  placeholderTextColor={COLORS.textTertiary}
                  value={name}
                  onChangeText={(text) => {
                    setName(text);
                    if (errors.name) setErrors({ ...errors, name: null });
                  }}
                  maxLength={CONFIG.MAX_HABIT_NAME_LENGTH}
                  autoFocus={!habit}
                />
                {errors.name && (
                  <Text style={styles.errorText}>{errors.name}</Text>
                )}
              </View>

              {/* Goal Type Selector */}
              <View style={styles.section}>
                <Text style={styles.label}>Goal Type</Text>
                <View style={styles.goalTypeContainer}>
                  {renderGoalTypeButton(GOAL_TYPES.BOOLEAN)}
                  {renderGoalTypeButton(GOAL_TYPES.COUNT)}
                  {renderGoalTypeButton(GOAL_TYPES.TIME)}
                </View>
              </View>

              {/* Goal Target Input (for Count/Time) */}
              {goalType !== GOAL_TYPES.BOOLEAN && (
                <View style={styles.section}>
                  <Text style={styles.label}>
                    Target {goalType === GOAL_TYPES.TIME ? '(minutes)' : '(times)'}
                  </Text>
                  <View style={styles.targetInputContainer}>
                    <TextInput
                      style={[
                        styles.input,
                        styles.targetInput,
                        errors.goalTarget && styles.inputError,
                      ]}
                      placeholder={GOAL_TYPE_CONFIG[goalType].placeholder}
                      placeholderTextColor={COLORS.textTertiary}
                      value={goalTarget}
                      onChangeText={(text) => {
                        setGoalTarget(text.replace(/[^0-9]/g, ''));
                        if (errors.goalTarget) setErrors({ ...errors, goalTarget: null });
                      }}
                      keyboardType="numeric"
                      maxLength={4}
                    />
                    <View style={styles.unitBadge}>
                      <Text style={styles.unitText}>
                        {GOAL_TYPE_CONFIG[goalType].unit}
                      </Text>
                    </View>
                  </View>
                  {errors.goalTarget && (
                    <Text style={styles.errorText}>{errors.goalTarget}</Text>
                  )}
                </View>
              )}

              {/* Emoji Picker */}
              <View style={styles.section}>
                <Text style={styles.label}>Icon</Text>
                <View style={styles.emojiGrid}>
                  {EMOJIS.map((emoji, index) => (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.emojiButton,
                        selectedEmoji === emoji && styles.emojiButtonSelected,
                      ]}
                      onPress={() => setSelectedEmoji(emoji)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.emojiText}>{emoji}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Color Picker */}
              <View style={styles.section}>
                <Text style={styles.label}>Color</Text>
                <View style={styles.colorGrid}>
                  {COLORS.habitColors.map((color, index) => (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.colorButton,
                        { backgroundColor: color },
                        selectedColor === color && styles.colorButtonSelected,
                      ]}
                      onPress={() => setSelectedColor(color)}
                      activeOpacity={0.7}
                    />
                  ))}
                </View>
              </View>
            </ScrollView>

            {/* Footer Buttons */}
            <View style={styles.footer}>
              {habit && (
                <TouchableOpacity 
                  style={styles.deleteButton} 
                  onPress={handleDelete}
                  activeOpacity={0.7}
                >
                  <Text style={styles.deleteButtonText}>Delete</Text>
                </TouchableOpacity>
              )}
              <View style={styles.saveButtonContainer}>
                <GradientButton
                  title={habit ? 'Save Changes' : 'Create Habit'}
                  onPress={handleSave}
                  colors={GRADIENTS.primary}
                />
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: COLORS.overlay,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  keyboardView: {
    width: '100%',
  },
  modalContent: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  closeButton: {
    padding: 8,
    marginRight: -8,
  },
  closeButtonText: {
    fontSize: 20,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  scrollView: {
    maxHeight: 500,
  },
  scrollContent: {
    padding: 24,
  },
  section: {
    marginBottom: 28,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 16,
    fontSize: 18,
    color: COLORS.text,
    backgroundColor: COLORS.card,
  },
  inputError: {
    borderColor: COLORS.error,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 12,
    marginTop: 6,
    marginLeft: 4,
  },
  // Goal Type Styles
  goalTypeContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  goalTypeButton: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: COLORS.card,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  goalTypeButtonSelected: {
    borderColor: COLORS.primary,
    backgroundColor: '#F0FDF4',
  },
  goalTypeIcon: {
    fontSize: 24,
    marginBottom: 6,
  },
  goalTypeLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  goalTypeLabelSelected: {
    color: COLORS.primary,
  },
  // Target Input Styles
  targetInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  targetInput: {
    flex: 1,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: '700',
  },
  unitBadge: {
    backgroundColor: COLORS.card,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  unitText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  // Emoji Grid
  emojiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  emojiButton: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emojiButtonSelected: {
    borderColor: COLORS.primary,
    backgroundColor: '#F0FDF4',
    transform: [{ scale: 1.05 }],
  },
  emojiText: {
    fontSize: 24,
  },
  // Color Grid
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  colorButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 3,
    borderColor: 'transparent',
  },
  colorButtonSelected: {
    borderColor: COLORS.text,
    transform: [{ scale: 1.15 }],
  },
  // Footer
  footer: {
    flexDirection: 'row',
    padding: 24,
    paddingTop: 16,
    gap: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  deleteButton: {
    flex: 1,
    backgroundColor: '#FEF2F2',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
  },
  deleteButtonText: {
    color: COLORS.error,
    fontSize: 16,
    fontWeight: '600',
  },
  saveButtonContainer: {
    flex: 2,
  },
});
