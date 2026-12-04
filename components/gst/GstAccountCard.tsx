import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { ScaledPressable } from '@components/ScaledPressable';
import { VerifiedBadge } from '@components/gst/VerifiedBadge';
import { borderRadius, theme } from '@constants/theme';
import { accountToGstDetails, isGstAccountVerified, type GstAccount } from '@/types/gst';

type GstAccountCardProps = {
  account: GstAccount;
  selected?: boolean;
  onPress?: () => void;
  showRadio?: boolean;
  showChevron?: boolean;
};

export function GstAccountCard({
  account,
  selected = false,
  onPress,
  showRadio = false,
  showChevron = false,
}: GstAccountCardProps) {
  const details = accountToGstDetails(account);
  const verified = isGstAccountVerified(account);

  const body = (
    <View
      style={[
        styles.card,
        selected && styles.cardSelected,
      ]}>
      <View style={styles.row}>
        <View style={styles.iconTile}>
          <Ionicons name="business-outline" size={20} color={theme.primary} />
        </View>

        <View style={styles.copy}>
          <Text style={styles.name} numberOfLines={2}>
            {details.businessName || details.gstNumber}
          </Text>
          <Text style={styles.gstin}>{details.gstNumber}</Text>
          <View style={styles.badges}>
            {verified ? <VerifiedBadge variant="verified" compact label="Verified" /> : null}
            {account.isDefault ? (
              <View style={styles.defaultChip}>
                <Text style={styles.defaultText}>Default</Text>
              </View>
            ) : null}
          </View>
        </View>

        {showRadio ? (
          <Ionicons
            name={selected ? 'checkmark-circle' : 'ellipse-outline'}
            size={24}
            color={selected ? theme.primary : theme.border}
          />
        ) : null}
        {showChevron ? (
          <Ionicons name="chevron-forward" size={18} color={theme.mediumGray} />
        ) : null}
      </View>
    </View>
  );

  if (!onPress) return body;

  return (
    <ScaledPressable onPress={onPress} accessibilityRole="button">
      {body}
    </ScaledPressable>
  );
}

const styles = StyleSheet.create({
  badges: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  card: {
    backgroundColor: theme.white,
    borderColor: theme.border,
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 14,
  },
  cardSelected: {
    backgroundColor: theme.primaryUltraLight,
    borderColor: theme.primary,
  },
  copy: {
    flex: 1,
  },
  defaultChip: {
    backgroundColor: `${theme.primary}22`,
    borderRadius: borderRadius.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  defaultText: {
    color: theme.primaryDark,
    fontSize: 10,
    fontWeight: '700',
  },
  gstin: {
    color: theme.textSecondary,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.8,
    marginTop: 3,
  },
  iconTile: {
    alignItems: 'center',
    backgroundColor: theme.primaryUltraLight,
    borderRadius: 12,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  name: {
    color: theme.textPrimary,
    fontSize: 14,
    fontWeight: '800',
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
});
