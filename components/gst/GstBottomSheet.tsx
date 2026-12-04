import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { BottomSheetTextInput } from '@gorhom/bottom-sheet';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { AppBottomSheet, type AppBottomSheetHandle } from '@components/ui/AppBottomSheet';
import { GstVerificationCard } from '@components/gst/GstVerificationCard';
import { ScaledPressable } from '@components/ScaledPressable';
import { getApiErrorMessage } from '@services/api';
import { useGstStore } from '@store/gstStore';
import { borderRadius, theme } from '@constants/theme';
import { isValidGstFormat } from '@utils/validation';
import type { GstDetails, GstValidationResult } from '@/types/gst';

type GstBottomSheetStep = 'input' | 'confirm';

type GstBottomSheetProps = {
  visible: boolean;
  initialGstNumber?: string;
  isEditMode?: boolean;
  onClose: () => void;
  onSave: (details: GstValidationResult) => Promise<void>;
};

/** Shared snaps: compact for input, expanded for keyboard + verify review. */
const GST_SNAP_POINTS = ['50%', '92%'] as const;

export function GstBottomSheet({
  visible,
  initialGstNumber = '',
  isEditMode = false,
  onClose,
  onSave,
}: GstBottomSheetProps) {
  const sheetRef = useRef<AppBottomSheetHandle>(null);
  const verifyGstin = useGstStore((s) => s.verifyGstin);
  const setVerifying = useGstStore((s) => s.setVerifying);
  const setValidationFailed = useGstStore((s) => s.setValidationFailed);
  const storeValidationError = useGstStore((s) => s.validationError);

  const [step, setStep] = useState<GstBottomSheetStep>('input');
  const [gstInput, setGstInput] = useState(initialGstNumber);
  const [validationResult, setValidationResult] = useState<GstValidationResult | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  const normalizedInput = gstInput.trim().toUpperCase();
  const isFormatValid = normalizedInput.length === 15 && isValidGstFormat(normalizedInput);
  const showFormatError =
    normalizedInput.length === 15 && !isValidGstFormat(normalizedInput);
  const canContinue = isFormatValid && !isValidating;
  const errorMessage =
    localError || (step === 'input' || step === 'confirm' ? storeValidationError : null);

  const snapPoints = useMemo(() => [...GST_SNAP_POINTS], []);

  const resetState = useCallback(() => {
    setStep('input');
    setGstInput(initialGstNumber);
    setValidationResult(null);
    setIsValidating(false);
    setIsSaving(false);
    setLocalError(null);
    setKeyboardOpen(false);
  }, [initialGstNumber]);

  useEffect(() => {
    if (!visible) {
      resetState();
      return;
    }
    setGstInput(initialGstNumber);
    setStep('input');
    setValidationResult(null);
    setLocalError(null);
  }, [visible, initialGstNumber, resetState]);

  useEffect(() => {
    if (!visible) return;

    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, () => {
      setKeyboardOpen(true);
      if (step === 'input') {
        // Expand so the GSTIN field stays above the keyboard.
        requestAnimationFrame(() => sheetRef.current?.snapToIndex(1));
      }
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardOpen(false);
      if (step === 'input') {
        requestAnimationFrame(() => sheetRef.current?.snapToIndex(0));
      }
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [visible, step]);

  const handleGstChange = (value: string) => {
    const cleaned = value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 15);
    setGstInput(cleaned);
    if (localError) setLocalError(null);
  };

  const handleContinue = useCallback(async () => {
    if (!canContinue) return;
    Keyboard.dismiss();
    setIsValidating(true);
    setLocalError(null);
    setVerifying();
    try {
      const result = await verifyGstin(normalizedInput);
      if (!result.verified || !result.isValid || !result.verificationToken) {
        const message = 'GSTIN could not be verified. Check the number and try again.';
        setValidationFailed(message);
        setLocalError(message);
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        return;
      }
      setValidationResult(result);
      setStep('confirm');
      requestAnimationFrame(() => sheetRef.current?.snapToIndex(1));
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      const message = getApiErrorMessage(error, 'Unable to verify GST. Please try again.');
      setValidationFailed(message);
      setLocalError(message);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsValidating(false);
    }
  }, [canContinue, normalizedInput, setVerifying, setValidationFailed, verifyGstin]);

  const handleSave = async () => {
    if (!validationResult || !validationResult.verificationToken || isSaving) return;
    setIsSaving(true);
    setLocalError(null);
    try {
      await onSave(validationResult);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onClose();
    } catch (error) {
      const message = getApiErrorMessage(error, 'Unable to save GST account. Please try again.');
      setValidationFailed(message);
      setLocalError(message);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = () => {
    if (validationResult) {
      setGstInput(validationResult.gstNumber);
    }
    setStep('input');
    setValidationResult(null);
    setLocalError(null);
    requestAnimationFrame(() => sheetRef.current?.snapToIndex(0));
  };

  const footer =
    step === 'input' ? (
      <ScaledPressable
        onPress={() => {
          void handleContinue();
        }}
        disabled={!canContinue}
        accessibilityRole="button"
        accessibilityLabel="Verify GSTIN"
        style={[styles.cta, canContinue ? styles.ctaEnabled : styles.ctaDisabled]}>
        {isValidating ? (
          <View style={styles.ctaRow}>
            <ActivityIndicator color={theme.textPrimary} size="small" />
            <Text style={styles.ctaText}>Verifying GSTIN...</Text>
          </View>
        ) : (
          <View style={styles.ctaRow}>
            <Ionicons
              name="shield-checkmark-outline"
              size={18}
              color={theme.textPrimary}
            />
            <Text style={styles.ctaText}>Verify GSTIN</Text>
          </View>
        )}
      </ScaledPressable>
    ) : (
      <View style={styles.footerStack}>
        <ScaledPressable
          onPress={() => {
            void handleSave();
          }}
          disabled={isSaving}
          accessibilityRole="button"
          accessibilityLabel="Confirm and save GST account"
          style={[styles.cta, styles.ctaEnabled, isSaving && styles.ctaBusy]}>
          {isSaving ? (
            <ActivityIndicator color={theme.textPrimary} size="small" />
          ) : (
            <Text style={styles.ctaText}>Confirm & Save GST Account</Text>
          )}
        </ScaledPressable>
        <ScaledPressable
          onPress={handleEdit}
          disabled={isSaving}
          accessibilityRole="button"
          accessibilityLabel="Edit GST"
          style={styles.secondaryCta}>
          <Text style={styles.secondaryCtaText}>Edit GST</Text>
        </ScaledPressable>
      </View>
    );

  return (
    <AppBottomSheet
      ref={sheetRef}
      visible={visible}
      onClose={onClose}
      name="gst-add-details"
      enableDynamicSizing={false}
      snapPoints={snapPoints}
      scrollable
      footer={footer}
      dismissOnBackdropPress={!isValidating && !isSaving}
      enablePanDownToClose={!isValidating && !isSaving}
      keyboardBehavior={Platform.OS === 'ios' ? 'extend' : 'interactive'}
      contentContainerStyle={styles.sheetContent}>
      {step === 'input' ? (
        <View style={[styles.inputStep, keyboardOpen && styles.inputStepKeyboard]}>
          <View style={styles.topBar}>
            <View style={styles.brandChip}>
              <Ionicons name="receipt-outline" size={16} color={theme.primaryDark} />
              <Text style={styles.brandChipText}>GST Invoice</Text>
            </View>
            <ScaledPressable
              onPress={onClose}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="Close"
              style={styles.closeBtn}>
              <Ionicons name="close" size={18} color={theme.darkGray} />
            </ScaledPressable>
          </View>

          <Text style={styles.title}>
            {isEditMode ? 'Update GST Details' : 'Add GST Details'}
          </Text>
          <Text style={styles.subtitle}>
            Enter your 15-character GSTIN. We’ll verify it instantly with the government registry.
          </Text>

          <View style={styles.fieldCard}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>GST NUMBER</Text>
              <Text
                style={[
                  styles.counter,
                  isFormatValid
                    ? styles.counterOk
                    : showFormatError
                      ? styles.counterError
                      : null,
                ]}>
                {normalizedInput.length}/15
              </Text>
            </View>

            <View style={styles.inputWrap}>
              <BottomSheetTextInput
                value={gstInput}
                onChangeText={handleGstChange}
                placeholder="e.g. 06AAPCB1113M1ZP"
                placeholderTextColor={theme.textMuted}
                autoCapitalize="characters"
                autoCorrect={false}
                autoFocus={false}
                maxLength={15}
                editable={!isValidating}
                returnKeyType="done"
                onFocus={() => {
                  setKeyboardOpen(true);
                  sheetRef.current?.snapToIndex(1);
                }}
                onSubmitEditing={() => {
                  if (canContinue) void handleContinue();
                }}
                style={[
                  styles.input,
                  {
                    borderColor: showFormatError || errorMessage
                      ? theme.error
                      : isFormatValid
                        ? theme.success
                        : theme.borderFocus,
                  },
                ]}
              />
              {gstInput.length > 0 ? (
                <ScaledPressable
                  onPress={() => {
                    setGstInput('');
                    setLocalError(null);
                  }}
                  hitSlop={10}
                  style={styles.clearBtn}
                  accessibilityLabel="Clear GSTIN">
                  <Ionicons name="close-circle" size={20} color={theme.mediumGray} />
                </ScaledPressable>
              ) : null}
            </View>

            {showFormatError ? (
              <Text style={styles.errorText}>Enter a valid 15-character GSTIN</Text>
            ) : isFormatValid && !errorMessage ? (
              <View style={styles.hintRow}>
                <Ionicons name="checkmark-circle" size={14} color={theme.success} />
                <Text style={styles.okText}>GSTIN format looks good</Text>
              </View>
            ) : (
              <Text style={styles.hintText}>
                Letters and numbers only · PAN sits in the middle of the GSTIN
              </Text>
            )}
          </View>

          {errorMessage ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={16} color={theme.error} />
              <Text style={styles.errorBannerText}>{errorMessage}</Text>
            </View>
          ) : null}

          <View style={styles.tips}>
            <View style={styles.tipItem}>
              <Ionicons name="shield-checkmark-outline" size={15} color={theme.primaryDark} />
              <Text style={styles.tipText}>Verified via Surepass production KYC</Text>
            </View>
            <View style={styles.tipItem}>
              <Ionicons name="document-text-outline" size={15} color={theme.primaryDark} />
              <Text style={styles.tipText}>Unlocks GST invoices on business orders</Text>
            </View>
          </View>
        </View>
      ) : validationResult ? (
        <View>
          {errorMessage ? (
            <View style={[styles.errorBanner, { marginBottom: 12 }]}>
              <Ionicons name="alert-circle" size={16} color={theme.error} />
              <Text style={styles.errorBannerText}>{errorMessage}</Text>
            </View>
          ) : null}
          <GstVerificationCard result={validationResult} hideActions />
        </View>
      ) : null}
    </AppBottomSheet>
  );
}

export type { GstDetails };

const styles = StyleSheet.create({
  brandChip: {
    alignItems: 'center',
    backgroundColor: theme.primaryUltraLight,
    borderColor: `${theme.primary}55`,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  brandChipText: {
    color: theme.textPrimary,
    fontSize: 12,
    fontWeight: '700',
  },
  clearBtn: {
    position: 'absolute',
    right: 12,
  },
  closeBtn: {
    alignItems: 'center',
    backgroundColor: theme.ultraLightGray,
    borderRadius: 16,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  counter: {
    color: theme.textMuted,
    fontSize: 11,
    fontWeight: '700',
  },
  counterError: {
    color: theme.error,
  },
  counterOk: {
    color: theme.success,
  },
  cta: {
    alignItems: 'center',
    borderRadius: borderRadius.lg,
    justifyContent: 'center',
    minHeight: 52,
    paddingVertical: 14,
  },
  ctaBusy: {
    opacity: 0.7,
  },
  ctaDisabled: {
    backgroundColor: theme.lightGray,
    opacity: 0.85,
  },
  ctaEnabled: {
    backgroundColor: theme.primary,
    opacity: 1,
  },
  ctaRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  ctaText: {
    color: theme.textPrimary,
    fontSize: 16,
    fontWeight: '800',
  },
  errorBanner: {
    alignItems: 'flex-start',
    backgroundColor: `${theme.error}12`,
    borderColor: `${theme.error}35`,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  errorBannerText: {
    color: theme.error,
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  errorText: {
    color: theme.error,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 8,
  },
  fieldCard: {
    backgroundColor: theme.bgMain,
    borderColor: theme.border,
    borderRadius: 18,
    borderWidth: 1,
    marginTop: 18,
    padding: 14,
  },
  footerStack: {
    gap: 8,
  },
  hintRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
    marginTop: 8,
  },
  hintText: {
    color: theme.textMuted,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 8,
  },
  input: {
    backgroundColor: theme.white,
    borderRadius: borderRadius.lg,
    borderWidth: 1.5,
    color: theme.textPrimary,
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 1.2,
    paddingHorizontal: 14,
    paddingRight: 42,
    paddingVertical: 14,
  },
  inputStep: {
    paddingBottom: 8,
  },
  inputStepKeyboard: {
    paddingBottom: 4,
  },
  inputWrap: {
    justifyContent: 'center',
    position: 'relative',
  },
  label: {
    color: theme.textSecondary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  labelRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  okText: {
    color: theme.success,
    fontSize: 12,
    fontWeight: '600',
  },
  secondaryCta: {
    alignItems: 'center',
    borderColor: theme.border,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 48,
    paddingVertical: 12,
  },
  secondaryCtaText: {
    color: theme.textSecondary,
    fontSize: 15,
    fontWeight: '700',
  },
  sheetContent: {
    paddingBottom: 8,
  },
  subtitle: {
    color: theme.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
  },
  tipItem: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  tipText: {
    color: theme.textSecondary,
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
  },
  tips: {
    backgroundColor: theme.primaryUltraLight,
    borderRadius: 14,
    gap: 10,
    marginTop: 14,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  title: {
    color: theme.textPrimary,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
    marginTop: 14,
  },
  topBar: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
