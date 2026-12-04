import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';

import { ScaledPressable } from '@components/ScaledPressable';
import { borderRadius, theme } from '@constants/theme';

type GstSuccessDialogProps = {
  visible: boolean;
  businessName: string;
  gstin: string;
  onClose: () => void;
};

export function GstSuccessDialog({
  visible,
  businessName,
  gstin,
  onClose,
}: GstSuccessDialogProps) {
  const handleClose = () => {
    void Haptics.selectionAsync();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleClose}>
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={handleClose}
          accessibilityRole="button"
          accessibilityLabel="Dismiss"
        />

        <Animated.View entering={FadeInDown.springify().damping(16)} style={styles.card}>
          <Animated.View entering={ZoomIn.duration(280).springify().damping(14)} style={styles.iconWrap}>
            <Ionicons name="checkmark-circle" size={40} color={theme.success} />
          </Animated.View>

          <Text style={styles.title}>GST account added</Text>
          <Text style={styles.message}>
            {businessName || 'Your business'} is verified and ready for GST invoices.
          </Text>

          <Animated.View entering={FadeIn.delay(80)} style={styles.metaCard}>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Business</Text>
              <Text style={styles.metaValue} numberOfLines={2}>
                {businessName || '—'}
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>GSTIN</Text>
              <Text style={styles.metaGstin}>{gstin}</Text>
            </View>
          </Animated.View>

          <ScaledPressable
            onPress={handleClose}
            accessibilityRole="button"
            accessibilityLabel="Done"
            style={styles.cta}>
            <Text style={styles.ctaLabel}>Done</Text>
          </ScaledPressable>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: theme.white,
    borderRadius: 24,
    elevation: 14,
    maxWidth: 360,
    paddingBottom: 20,
    paddingHorizontal: 22,
    paddingTop: 28,
    shadowColor: theme.black,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 28,
    width: '100%',
  },
  cta: {
    alignItems: 'center',
    backgroundColor: theme.primary,
    borderRadius: borderRadius.lg,
    marginTop: 20,
    minHeight: 50,
    justifyContent: 'center',
    width: '100%',
  },
  ctaLabel: {
    color: theme.textOnPrimary,
    fontSize: 16,
    fontWeight: '800',
  },
  divider: {
    backgroundColor: theme.border,
    height: StyleSheet.hairlineWidth,
    marginVertical: 12,
  },
  iconWrap: {
    alignItems: 'center',
    backgroundColor: `${theme.success}14`,
    borderRadius: 36,
    height: 72,
    justifyContent: 'center',
    marginBottom: 14,
    width: 72,
  },
  message: {
    color: theme.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 16,
    textAlign: 'center',
  },
  metaCard: {
    backgroundColor: theme.bgMain,
    borderColor: theme.border,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
    width: '100%',
  },
  metaGstin: {
    color: theme.textPrimary,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginTop: 4,
  },
  metaLabel: {
    color: theme.textMuted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  metaRow: {
    gap: 2,
  },
  metaValue: {
    color: theme.textPrimary,
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 20,
    marginTop: 4,
  },
  overlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(28, 28, 28, 0.5)',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  title: {
    color: theme.textPrimary,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
    marginBottom: 8,
    textAlign: 'center',
  },
});
