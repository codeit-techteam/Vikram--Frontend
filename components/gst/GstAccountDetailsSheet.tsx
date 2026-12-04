import { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppBottomSheet } from '@components/ui/AppBottomSheet';
import { BottomSheetHeader } from '@components/ui/BottomSheetHeader';
import { GstBusinessInfo } from '@components/gst/GstBusinessInfo';
import { ScaledPressable } from '@components/ScaledPressable';
import { VerifiedBadge } from '@components/gst/VerifiedBadge';
import { borderRadius, theme } from '@constants/theme';
import { accountToGstDetails, isGstAccountVerified, type GstAccount } from '@/types/gst';

type GstAccountDetailsSheetProps = {
  visible: boolean;
  account: GstAccount | null;
  busy?: boolean;
  onSetDefault: (id: string) => Promise<void>;
  onArchive: (id: string) => Promise<void>;
  onClose: () => void;
};

export function GstAccountDetailsSheet({
  visible,
  account,
  busy,
  onSetDefault,
  onArchive,
  onClose,
}: GstAccountDetailsSheetProps) {
  const [acting, setActing] = useState(false);
  const details = account ? accountToGstDetails(account) : null;

  const confirmArchive = () => {
    if (!account) return;
    Alert.alert(
      'Archive GST account?',
      'This GSTIN will be removed from checkout and invoice selection. You can add it again later.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Archive',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              setActing(true);
              try {
                await onArchive(account.id);
                onClose();
              } finally {
                setActing(false);
              }
            })();
          },
        },
      ],
    );
  };

  return (
    <AppBottomSheet
      visible={visible}
      onClose={onClose}
      name="gst-account-details"
      scrollable
      dismissOnBackdropPress={!acting && !busy}>
      {!account || !details ? (
        <Text style={styles.fallback}>No account selected</Text>
      ) : (
        <>
          <BottomSheetHeader
            title="GST Account"
            subtitle={details.businessName || details.gstNumber}
            onClose={onClose}
            rightSlot={
              isGstAccountVerified(account) ? (
                <View style={styles.verifiedSlot}>
                  <VerifiedBadge variant="verified" compact label="Verified" />
                </View>
              ) : null
            }
          />

          <GstBusinessInfo
            data={{ ...details, status: account.registrationStatus ?? undefined }}
          />

          {!account.isDefault ? (
            <ScaledPressable
              onPress={() => {
                void (async () => {
                  setActing(true);
                  try {
                    await onSetDefault(account.id);
                  } finally {
                    setActing(false);
                  }
                })();
              }}
              disabled={acting || busy}
              style={[styles.primaryBtn, (acting || busy) && styles.disabled]}>
              {acting || busy ? (
                <ActivityIndicator color={theme.textPrimary} size="small" />
              ) : (
                <Text style={styles.primaryBtnText}>Set as Default</Text>
              )}
            </ScaledPressable>
          ) : (
            <View style={styles.defaultRow}>
              <Ionicons name="star" size={16} color={theme.primary} />
              <Text style={styles.defaultText}>Default billing account</Text>
            </View>
          )}

          <ScaledPressable
            onPress={confirmArchive}
            disabled={acting || busy}
            style={[styles.dangerBtn, (acting || busy) && styles.disabled]}>
            <Text style={styles.dangerBtnText}>Archive Account</Text>
          </ScaledPressable>
        </>
      )}
    </AppBottomSheet>
  );
}

const styles = StyleSheet.create({
  dangerBtn: {
    alignItems: 'center',
    borderColor: theme.error,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    marginTop: 10,
    paddingVertical: 14,
  },
  dangerBtnText: {
    color: theme.error,
    fontSize: 15,
    fontWeight: '700',
  },
  defaultRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    marginTop: 16,
  },
  defaultText: {
    color: theme.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  disabled: {
    opacity: 0.65,
  },
  fallback: {
    color: theme.textSecondary,
    fontSize: 14,
    paddingVertical: 12,
  },
  primaryBtn: {
    alignItems: 'center',
    backgroundColor: theme.primary,
    borderRadius: borderRadius.lg,
    marginTop: 16,
    paddingVertical: 14,
  },
  primaryBtnText: {
    color: theme.textPrimary,
    fontSize: 15,
    fontWeight: '800',
  },
  verifiedSlot: {
    marginRight: 8,
  },
});
