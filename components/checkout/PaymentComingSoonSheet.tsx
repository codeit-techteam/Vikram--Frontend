import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppBottomSheet } from '@components/ui/AppBottomSheet';
import { ScaledPressable } from '@components/ScaledPressable';
import { borderRadius, theme } from '@constants/theme';

type PaymentComingSoonSheetProps = {
  visible: boolean;
  title: string;
  message: string;
  onClose: () => void;
};

export function PaymentComingSoonSheet({
  visible,
  title,
  message,
  onClose,
}: PaymentComingSoonSheetProps) {
  return (
    <AppBottomSheet
      visible={visible}
      onClose={onClose}
      name="payment-coming-soon"
      contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <View style={styles.iconCircle}>
          <Ionicons name="time-outline" size={26} color={theme.primary} />
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>
      </View>
      <ScaledPressable onPress={onClose} style={styles.cta}>
        <Text style={styles.ctaText}>Got it</Text>
      </ScaledPressable>
    </AppBottomSheet>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: 8,
  },
  cta: {
    alignItems: 'center',
    backgroundColor: theme.primary,
    borderRadius: borderRadius.lg,
    paddingVertical: 14,
  },
  ctaText: {
    color: theme.textPrimary,
    fontSize: 15,
    fontWeight: '800',
  },
  hero: {
    alignItems: 'center',
    paddingBottom: 16,
  },
  iconCircle: {
    alignItems: 'center',
    backgroundColor: theme.primaryUltraLight,
    borderRadius: 28,
    height: 56,
    justifyContent: 'center',
    marginBottom: 14,
    width: 56,
  },
  message: {
    color: theme.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  title: {
    color: theme.textPrimary,
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
  },
});
