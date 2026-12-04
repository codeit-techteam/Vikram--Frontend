import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackHeader } from '@components/BackHeader';
import { GstAccountCard } from '@components/gst/GstAccountCard';
import { GstAccountDetailsSheet } from '@components/gst/GstAccountDetailsSheet';
import { GstBottomSheet } from '@components/gst/GstBottomSheet';
import { GstSuccessDialog } from '@components/gst/GstSuccessDialog';
import { ScaledPressable } from '@components/ScaledPressable';
import { getApiErrorMessage } from '@services/api';
import { useGstStore } from '@store/gstStore';
import { safeGoBack } from '@utils/navigation';
import { borderRadius, theme } from '@constants/theme';
import { type GstAccount, type GstValidationResult } from '@/types/gst';

type SuccessPayload = {
  businessName: string;
  gstin: string;
};

export default function GstAccountsScreen() {
  const accounts = useGstStore((s) => s.accounts);
  const loading = useGstStore((s) => s.loading);
  const loadAccounts = useGstStore((s) => s.loadAccounts);
  const saveGstDetails = useGstStore((s) => s.saveGstDetails);
  const setDefaultAccount = useGstStore((s) => s.setDefaultAccount);
  const archiveAccount = useGstStore((s) => s.archiveAccount);
  const triggerSuccessBanner = useGstStore((s) => s.triggerSuccessBanner);

  const [addVisible, setAddVisible] = useState(false);
  const [detailsAccount, setDetailsAccount] = useState<GstAccount | null>(null);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState<SuccessPayload | null>(null);

  const activeAccounts = useMemo(
    () => accounts.filter((a) => !a.isArchived),
    [accounts],
  );

  useEffect(() => {
    void loadAccounts();
  }, [loadAccounts]);

  const openAddSheet = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setAddVisible(true);
  }, []);

  const handleSave = useCallback(
    async (result: GstValidationResult) => {
      if (saving) return;
      setSaving(true);
      try {
        await saveGstDetails(result);
        triggerSuccessBanner();
        setAddVisible(false);
        setSuccess({
          businessName: result.businessName || result.gstNumber,
          gstin: result.gstNumber,
        });
      } catch (error) {
        const message = getApiErrorMessage(error, 'Unable to save GST account. Please try again.');
        Alert.alert('Could not save GST', message);
        throw error;
      } finally {
        setSaving(false);
      }
    },
    [saveGstDetails, saving, triggerSuccessBanner],
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <BackHeader title="GST Accounts" onBack={() => safeGoBack('/(tabs)/account')} />

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag">
        <ScaledPressable
          onPress={openAddSheet}
          accessibilityRole="button"
          accessibilityLabel="Add GST"
          style={styles.addBtn}>
          <Ionicons name="add" size={22} color={theme.textPrimary} />
          <Text style={styles.addBtnText}>Add GST</Text>
        </ScaledPressable>

        {loading && activeAccounts.length === 0 ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator color={theme.primary} />
            <Text style={styles.loadingText}>Loading GST accounts…</Text>
          </View>
        ) : activeAccounts.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons name="receipt-outline" size={30} color={theme.primary} />
            </View>
            <Text style={styles.emptyTitle}>No GST accounts yet</Text>
            <Text style={styles.emptyBody}>
              Verify your GSTIN to receive GST invoices on business purchases.
            </Text>
            <ScaledPressable
              onPress={openAddSheet}
              accessibilityRole="button"
              accessibilityLabel="Add your first GSTIN"
              style={styles.emptyCta}>
              <Text style={styles.emptyCtaText}>Add your first GSTIN</Text>
            </ScaledPressable>
          </View>
        ) : (
          <View style={styles.list}>
            {activeAccounts.map((account) => (
              <GstAccountCard
                key={account.id}
                account={account}
                showChevron
                onPress={() => setDetailsAccount(account)}
              />
            ))}
          </View>
        )}
      </ScrollView>

      <GstBottomSheet
        visible={addVisible}
        onClose={() => setAddVisible(false)}
        onSave={handleSave}
      />

      <GstAccountDetailsSheet
        visible={Boolean(detailsAccount)}
        account={detailsAccount}
        busy={loading}
        onSetDefault={setDefaultAccount}
        onArchive={archiveAccount}
        onClose={() => setDetailsAccount(null)}
      />

      <GstSuccessDialog
        visible={Boolean(success)}
        businessName={success?.businessName ?? ''}
        gstin={success?.gstin ?? ''}
        onClose={() => setSuccess(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  addBtn: {
    alignItems: 'center',
    backgroundColor: theme.primary,
    borderRadius: borderRadius.lg,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    marginBottom: 16,
    paddingVertical: 14,
  },
  addBtnText: {
    color: theme.textPrimary,
    fontSize: 15,
    fontWeight: '800',
  },
  emptyBody: {
    color: theme.textSecondary,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 6,
    textAlign: 'center',
  },
  emptyCard: {
    alignItems: 'center',
    backgroundColor: theme.white,
    borderColor: theme.border,
    borderRadius: 16,
    borderWidth: 1,
    padding: 28,
  },
  emptyCta: {
    backgroundColor: theme.primaryUltraLight,
    borderColor: theme.primary,
    borderRadius: borderRadius.lg,
    borderWidth: 1.5,
    marginTop: 18,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  emptyCtaText: {
    color: theme.textPrimary,
    fontSize: 14,
    fontWeight: '800',
  },
  emptyIcon: {
    alignItems: 'center',
    backgroundColor: theme.primaryUltraLight,
    borderRadius: 18,
    height: 64,
    justifyContent: 'center',
    marginBottom: 12,
    width: 64,
  },
  emptyTitle: {
    color: theme.textPrimary,
    fontSize: 17,
    fontWeight: '800',
  },
  list: {
    gap: 10,
  },
  loadingText: {
    color: theme.textSecondary,
    fontSize: 13,
    marginTop: 12,
  },
  loadingWrap: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  safe: {
    backgroundColor: theme.bgMain,
    flex: 1,
  },
  scroll: {
    padding: 16,
    paddingBottom: 40,
  },
});
