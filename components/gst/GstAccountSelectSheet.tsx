import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { AppBottomSheet } from '@components/ui/AppBottomSheet';
import { BottomSheetHeader } from '@components/ui/BottomSheetHeader';
import { GstAccountCard } from '@components/gst/GstAccountCard';
import { ScaledPressable } from '@components/ScaledPressable';
import { theme } from '@constants/theme';
import type { GstAccount } from '@/types/gst';

type GstAccountSelectSheetProps = {
  visible: boolean;
  accounts: GstAccount[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAddNew: () => void;
  onClose: () => void;
};

export function GstAccountSelectSheet({
  visible,
  accounts,
  selectedId,
  onSelect,
  onAddNew,
  onClose,
}: GstAccountSelectSheetProps) {
  const isEmpty = accounts.length === 0;

  return (
    <AppBottomSheet
      visible={visible}
      onClose={onClose}
      name="gst-account-select"
      scrollable={!isEmpty && accounts.length > 3}
      contentContainerStyle={styles.content}>
      <BottomSheetHeader
        title="Select GST Account"
        subtitle="Choose which GSTIN to use for this invoice."
        onClose={onClose}
      />

      {isEmpty ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Ionicons name="receipt-outline" size={28} color={theme.primary} />
          </View>
          <Text style={styles.emptyTitle}>No GST accounts added yet</Text>
          <Text style={styles.emptyBody}>
            Add your business GSTIN to receive eligible GST invoices.
          </Text>
        </View>
      ) : (
        <View style={styles.list}>
          {accounts.map((account) => (
            <GstAccountCard
              key={account.id}
              account={account}
              selected={account.id === selectedId}
              showRadio
              onPress={() => {
                void Haptics.selectionAsync();
                onSelect(account.id);
              }}
            />
          ))}
        </View>
      )}

      <ScaledPressable
        onPress={() => {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onAddNew();
        }}
        style={styles.addCard}
        accessibilityRole="button"
        accessibilityLabel="Add GST Account">
        <View style={styles.addIcon}>
          <Ionicons name="add-circle" size={22} color={theme.primary} />
        </View>
        <View style={styles.addCopy}>
          <Text style={styles.addTitle}>Add GST Account</Text>
          <Text style={styles.addSubtitle}>Verify and save another business GSTIN.</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={theme.mediumGray} />
      </ScaledPressable>
    </AppBottomSheet>
  );
}

const styles = StyleSheet.create({
  addCard: {
    alignItems: 'center',
    backgroundColor: theme.primaryUltraLight,
    borderColor: theme.primary,
    borderRadius: 16,
    borderStyle: 'dashed',
    borderWidth: 1.5,
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  addCopy: {
    flex: 1,
  },
  addIcon: {
    alignItems: 'center',
    backgroundColor: theme.white,
    borderRadius: 12,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  addSubtitle: {
    color: theme.textSecondary,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 2,
  },
  addTitle: {
    color: theme.textPrimary,
    fontSize: 14,
    fontWeight: '800',
  },
  content: {
    paddingBottom: 8,
  },
  empty: {
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 8,
    paddingVertical: 12,
  },
  emptyBody: {
    color: theme.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
    textAlign: 'center',
  },
  emptyIcon: {
    alignItems: 'center',
    backgroundColor: theme.primaryUltraLight,
    borderRadius: 16,
    height: 56,
    justifyContent: 'center',
    marginBottom: 12,
    width: 56,
  },
  emptyTitle: {
    color: theme.textPrimary,
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
  },
  list: {
    gap: 10,
    marginBottom: 12,
  },
});
