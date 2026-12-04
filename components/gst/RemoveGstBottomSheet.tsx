import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppBottomSheet } from '@components/ui/AppBottomSheet';
import { ScaledPressable } from '@components/ScaledPressable';
import { borderRadius, theme } from '@constants/theme';

type RemoveGstBottomSheetProps = {
  visible: boolean;
  title?: string;
  message?: string;
  cancelLabel?: string;
  confirmLabel?: string;
  isRemoving?: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export function RemoveGstBottomSheet({
  visible,
  title = 'Remove GST Details?',
  message = 'Removing GST will stop GST Invoice generation for future orders.',
  cancelLabel = 'Cancel',
  confirmLabel = 'Remove',
  isRemoving,
  onClose,
  onConfirm,
}: RemoveGstBottomSheetProps) {
  return (
    <AppBottomSheet
      visible={visible}
      onClose={onClose}
      name="gst-remove"
      dismissOnBackdropPress={!isRemoving}
      enablePanDownToClose={!isRemoving}
      contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <View style={styles.iconCircle}>
          <Ionicons name="trash-outline" size={26} color={theme.error} />
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>
      </View>

      <ScaledPressable
        onPress={onConfirm}
        disabled={isRemoving}
        style={[styles.dangerBtn, isRemoving && styles.disabled]}>
        <Text style={styles.dangerText}>{confirmLabel}</Text>
      </ScaledPressable>
      <ScaledPressable
        onPress={onClose}
        disabled={isRemoving}
        style={styles.cancelBtn}>
        <Text style={styles.cancelText}>{cancelLabel}</Text>
      </ScaledPressable>
    </AppBottomSheet>
  );
}

const styles = StyleSheet.create({
  cancelBtn: {
    alignItems: 'center',
    borderColor: theme.border,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    paddingVertical: 14,
  },
  cancelText: {
    color: theme.textSecondary,
    fontSize: 15,
    fontWeight: '700',
  },
  content: {
    paddingBottom: 8,
  },
  dangerBtn: {
    alignItems: 'center',
    backgroundColor: theme.error,
    borderRadius: borderRadius.lg,
    marginBottom: 10,
    paddingVertical: 14,
  },
  dangerText: {
    color: theme.white,
    fontSize: 15,
    fontWeight: '800',
  },
  disabled: {
    opacity: 0.7,
  },
  hero: {
    alignItems: 'center',
    paddingBottom: 16,
  },
  iconCircle: {
    alignItems: 'center',
    backgroundColor: `${theme.error}12`,
    borderRadius: 28,
    height: 56,
    justifyContent: 'center',
    marginBottom: 12,
    width: 56,
  },
  message: {
    color: theme.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 8,
    textAlign: 'center',
  },
  title: {
    color: theme.textPrimary,
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
  },
});
