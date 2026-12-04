import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ScaledPressable } from '@components/ScaledPressable';
import { VerifiedBadge } from '@components/gst/VerifiedBadge';
import { useTranslation } from '@store/languageStore';
import { borderRadius, theme } from '@constants/theme';
import { formatINR } from '@utils/formatCurrency';
import type { GstDetails } from '@/types/gst';

type GstVerifiedCardProps = {
  details: GstDetails;
  appliedTitle?: string;
  editLabel?: string;
  discountPercent?: number;
  discountAmount?: number;
  onPress: () => void;
};

export function GstVerifiedCard({
  details,
  appliedTitle = 'GST Invoice Applied',
  editLabel = 'Change',
  discountPercent = 18,
  discountAmount = 0,
  onPress,
}: GstVerifiedCardProps) {
  const { t } = useTranslation();
  const hasDiscount = discountAmount > 0;
  const isVerified = details.status === 'verified';

  return (
    <ScaledPressable onPress={onPress} style={styles.pressable}>
      <Animated.View entering={FadeInDown.duration(260)} style={styles.card}>
        <View style={styles.header}>
          <View style={styles.shield}>
            <Ionicons name="shield-checkmark" size={20} color="#FFFFFF" />
          </View>
          <View style={styles.headerCopy}>
            <View style={styles.titleRow}>
              <Text style={styles.title}>{appliedTitle}</Text>
              {isVerified ? <VerifiedBadge variant="verified" compact /> : null}
            </View>
            {hasDiscount ? (
              <Text style={styles.discount}>
                {discountPercent}% {t('applied')} · {t('save')} {formatINR(discountAmount)}
              </Text>
            ) : null}
          </View>
          <View style={styles.changeWrap}>
            <Text style={styles.change}>{editLabel}</Text>
            <Ionicons name="chevron-forward" size={14} color={theme.primary} />
          </View>
        </View>

        <View style={styles.body}>
          <Text style={styles.label}>GSTIN</Text>
          <Text style={styles.gstin}>{details.gstNumber}</Text>
          <Text style={styles.business} numberOfLines={2}>
            {details.businessName}
          </Text>
          {details.state ? (
            <View style={styles.stateRow}>
              <Ionicons name="location-outline" size={12} color={theme.textMuted} />
              <Text style={styles.state}>{details.state}</Text>
            </View>
          ) : null}
        </View>
      </Animated.View>
    </ScaledPressable>
  );
}

const styles = StyleSheet.create({
  body: {
    backgroundColor: theme.bgMain,
    borderColor: theme.border,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    padding: 12,
  },
  business: {
    color: theme.textPrimary,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 10,
  },
  card: {
    backgroundColor: theme.white,
    borderColor: `${theme.success}35`,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
    padding: 16,
  },
  change: {
    color: theme.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  changeWrap: {
    alignItems: 'flex-end',
    marginLeft: 8,
  },
  discount: {
    color: theme.success,
    fontSize: 11,
    fontWeight: '700',
    marginTop: 4,
  },
  gstin: {
    color: theme.textPrimary,
    fontSize: 14,
    fontVariant: ['tabular-nums'],
    fontWeight: '800',
    letterSpacing: 1,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 14,
  },
  headerCopy: {
    flex: 1,
  },
  label: {
    color: theme.textMuted,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 4,
  },
  pressable: {
    width: '100%',
  },
  shield: {
    alignItems: 'center',
    backgroundColor: theme.success,
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    marginRight: 12,
    width: 40,
  },
  state: {
    color: theme.textSecondary,
    fontSize: 12,
  },
  stateRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
    marginTop: 4,
  },
  title: {
    color: theme.textPrimary,
    fontSize: 15,
    fontWeight: '800',
  },
  titleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
});
