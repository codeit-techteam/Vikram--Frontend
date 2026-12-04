import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn } from 'react-native-reanimated';

import { ScaledPressable } from '@components/ScaledPressable';
import { theme } from '@constants/theme';

type GstInvoiceCardProps = {
  title?: string;
  subtitle?: string;
  onPress: () => void;
};

/** Shown when GST invoice is off / no account selected — tap to open sheet */
export function GstInvoiceCard({
  title = 'Issue GST Invoice',
  subtitle = 'Add your verified GSTIN to receive an eligible business tax invoice.',
  onPress,
}: GstInvoiceCardProps) {
  return (
    <ScaledPressable onPress={onPress} style={styles.pressable}>
      <Animated.View entering={FadeIn.duration(220)} style={styles.card}>
        <View style={styles.iconTile}>
          <Ionicons name="receipt-outline" size={22} color={theme.primary} />
        </View>

        <View style={styles.copy}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>

        <Ionicons name="chevron-forward" size={18} color={theme.mediumGray} />
      </Animated.View>
    </ScaledPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: theme.white,
    borderColor: theme.border,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
    padding: 16,
  },
  copy: {
    flex: 1,
  },
  iconTile: {
    alignItems: 'center',
    backgroundColor: theme.primaryUltraLight,
    borderRadius: 14,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  pressable: {
    width: '100%',
  },
  subtitle: {
    color: theme.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  title: {
    color: theme.textPrimary,
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 4,
  },
});
