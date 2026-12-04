import { ActivityIndicator, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';

import { GstBusinessInfo } from '@components/gst/GstBusinessInfo';
import { ScaledPressable } from '@components/ScaledPressable';
import { VerifiedBadge } from '@components/gst/VerifiedBadge';
import { borderRadius, theme } from '@constants/theme';
import type { GstValidationResult } from '@/types/gst';

type GstVerificationCardProps = {
  result: GstValidationResult;
  onSave?: () => void;
  onEdit?: () => void;
  isSaving?: boolean;
  saveLabel?: string;
  editLabel?: string;
  /** When true, CTAs are rendered by the parent sheet footer. */
  hideActions?: boolean;
};

export function GstVerificationCard({
  result,
  onSave,
  onEdit,
  isSaving,
  saveLabel = 'Confirm & Save GST Account',
  editLabel = 'Edit GSTIN',
  hideActions = false,
}: GstVerificationCardProps) {
  return (
    <Animated.View entering={FadeInDown.duration(280)}>
      <View style={{ alignItems: 'center', paddingTop: 2, paddingBottom: 10 }}>
        <Animated.View
          entering={ZoomIn.duration(260).springify().damping(14)}
          style={{
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: `${theme.success}15`,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 10,
          }}>
          <Ionicons name="checkmark-circle" size={32} color={theme.success} />
        </Animated.View>
        <Text style={{ fontSize: 20, fontWeight: '800', color: theme.textPrimary }}>
          Verified GST Details
        </Text>
        {result.verified !== false && result.status === 'verified' ? (
          <View style={{ marginTop: 8 }}>
            <VerifiedBadge variant="verified" label="Verified" />
          </View>
        ) : (
          <Text style={{ marginTop: 8, fontSize: 13, color: theme.error, fontWeight: '600' }}>
            Verification required before saving
          </Text>
        )}
        <Text
          style={{
            marginTop: 8,
            fontSize: 13,
            color: theme.textSecondary,
            textAlign: 'center',
            lineHeight: 18,
            paddingHorizontal: 8,
          }}>
          Review the registered details, then confirm to save this GSTIN to your account.
        </Text>
      </View>

      <GstBusinessInfo
        data={{
          gstNumber: result.gstNumber,
          businessName: result.businessName,
          registeredAddress: result.registeredAddress,
          state: result.state,
          status: result.status,
          tradeName: result.tradeName,
          businessType: result.businessType,
          taxpayerType: result.taxpayerType,
          registrationStatus: result.registrationStatus,
          registrationDate: result.registrationDate,
        }}
      />

      {!hideActions ? (
        <>
          <Animated.View entering={FadeInDown.delay(100).duration(250)} style={{ marginTop: 20 }}>
            <ScaledPressable
              onPress={onSave}
              disabled={isSaving || result.verified === false || result.status !== 'verified'}
              style={{
                backgroundColor: theme.primary,
                borderRadius: borderRadius.lg,
                paddingVertical: 16,
                alignItems: 'center',
                marginBottom: 10,
                opacity: isSaving ? 0.7 : 1,
              }}>
              {isSaving ? (
                <ActivityIndicator color={theme.textPrimary} size="small" />
              ) : (
                <Text style={{ fontSize: 16, fontWeight: '800', color: theme.textPrimary }}>
                  {saveLabel}
                </Text>
              )}
            </ScaledPressable>
          </Animated.View>

          <ScaledPressable
            onPress={onEdit}
            style={{
              borderRadius: borderRadius.lg,
              borderWidth: 1,
              borderColor: theme.border,
              paddingVertical: 14,
              alignItems: 'center',
            }}>
            <Text style={{ fontSize: 15, fontWeight: '700', color: theme.textSecondary }}>
              {editLabel}
            </Text>
          </ScaledPressable>
        </>
      ) : null}
    </Animated.View>
  );
}
