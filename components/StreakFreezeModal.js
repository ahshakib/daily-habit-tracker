/**
 * StreakFreezeModal Component
 * Shows when user has missed a habit and offers to use a streak freeze
 * Premium feature that prevents burnout guilt
 */

import { LinearGradient } from 'expo-linear-gradient';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../constants/colors';

export default function StreakFreezeModal({
  visible,
  onClose,
  onUseFreeze,
  habitName,
  habitEmoji,
  availableFreezes,
  currentStreak
}) {
  const renderFreezeIcons = () => {
    const icons = [];
    for (let i = 0; i < 2; i++) {
      icons.push(
        <Text 
          key={i} 
          style={[
            styles.freezeIcon,
            i >= availableFreezes && styles.freezeIconUsed
          ]}
        >
          ❄️
        </Text>
      );
    }
    return icons;
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity 
          style={styles.backdrop} 
          activeOpacity={1} 
          onPress={onClose}
        />
        
        <View style={styles.modal}>
          {/* Header with emoji */}
          <View style={styles.iconContainer}>
            <Text style={styles.habitEmoji}>{habitEmoji || '✨'}</Text>
          </View>

          <Text style={styles.title}>Missed Yesterday?</Text>
          
          <Text style={styles.message}>
            It's okay! Life happens. You can use a{' '}
            <Text style={styles.highlight}>Streak Freeze</Text> to preserve your
            {currentStreak > 0 ? ` ${currentStreak}-day streak` : ' progress'}.
          </Text>

          {/* Available freezes */}
          <View style={styles.freezeContainer}>
            <Text style={styles.freezeLabel}>Freezes Available</Text>
            <View style={styles.freezeIcons}>
              {renderFreezeIcons()}
            </View>
            <Text style={styles.freezeCount}>
              {availableFreezes} of 2 remaining this month
            </Text>
          </View>

          {/* Action buttons */}
          <View style={styles.buttonsContainer}>
            <TouchableOpacity
              style={styles.skipButton}
              onPress={onClose}
              activeOpacity={0.7}
            >
              <Text style={styles.skipButtonText}>Skip</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.freezeButton}
              onPress={onUseFreeze}
              activeOpacity={0.8}
              disabled={availableFreezes <= 0}
            >
              <LinearGradient
                colors={availableFreezes > 0 ? ['#38BDF8', '#0EA5E9'] : [COLORS.border, COLORS.border]}
                style={styles.freezeButtonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.freezeEmoji}>❄️</Text>
                <Text style={[
                  styles.freezeButtonText,
                  availableFreezes <= 0 && styles.freezeButtonTextDisabled
                ]}>
                  Use Freeze
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Encouraging message */}
          <Text style={styles.encouragement}>
            "It's okay. Let's continue today." 💪
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.overlay,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  modal: {
    backgroundColor: COLORS.card,
    borderRadius: 28,
    padding: 28,
    width: '85%',
    maxWidth: 360,
    alignItems: 'center',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F0F9FF', // Light ice blue
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  habitEmoji: {
    fontSize: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 12,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  highlight: {
    color: '#0EA5E9', // Ice blue
    fontWeight: '600',
  },
  freezeContainer: {
    alignItems: 'center',
    marginBottom: 24,
    padding: 16,
    backgroundColor: COLORS.background,
    borderRadius: 16,
    width: '100%',
  },
  freezeLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  freezeIcons: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  freezeIcon: {
    fontSize: 32,
  },
  freezeIconUsed: {
    opacity: 0.3,
  },
  freezeCount: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  buttonsContainer: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    marginBottom: 20,
  },
  skipButton: {
    flex: 1,
    paddingVertical: 16,
    backgroundColor: COLORS.background,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  freezeButton: {
    flex: 1,
  },
  freezeButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
  },
  freezeEmoji: {
    fontSize: 18,
  },
  freezeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  freezeButtonTextDisabled: {
    color: COLORS.textTertiary,
  },
  encouragement: {
    fontSize: 14,
    color: COLORS.textTertiary,
    fontStyle: 'italic',
    textAlign: 'center',
  },
});
