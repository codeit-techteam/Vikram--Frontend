import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { ScaledPressable } from '@components/ScaledPressable';
import { borderRadius, theme } from '@constants/theme';

type BottomSheetHeaderProps = {
  title: string;
  subtitle?: string;
  onClose?: () => void;
  /** Soft yellow icon tile (optional). */
  icon?: keyof typeof Ionicons.glyphMap;
  align?: 'left' | 'center';
  rightSlot?: ReactNode;
};

export function BottomSheetHeader({
  title,
  subtitle,
  onClose,
  icon,
  align = 'left',
  rightSlot,
}: BottomSheetHeaderProps) {
  const centered = align === 'center';

  return (
    <View style={[styles.wrap, centered && styles.wrapCenter]}>
      {onClose || rightSlot ? (
        <View style={styles.topRow}>
          <View style={styles.topSpacer} />
          {rightSlot}
          {onClose ? (
            <ScaledPressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close"
              hitSlop={12}
              style={styles.closeBtn}>
              <Ionicons name="close" size={18} color={theme.darkGray} />
            </ScaledPressable>
          ) : null}
        </View>
      ) : null}

      {icon ? (
        <View style={[styles.iconTile, centered && styles.iconTileCenter]}>
          <Ionicons name={icon} size={22} color={theme.primary} />
        </View>
      ) : null}

      <Text style={[styles.title, centered && styles.textCenter]}>{title}</Text>
      {subtitle ? (
        <Text style={[styles.subtitle, centered && styles.textCenter]}>{subtitle}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  closeBtn: {
    alignItems: 'center',
    backgroundColor: theme.ultraLightGray,
    borderRadius: 16,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  iconTile: {
    alignItems: 'center',
    backgroundColor: theme.primaryUltraLight,
    borderRadius: borderRadius.xl,
    height: 48,
    justifyContent: 'center',
    marginBottom: 12,
    width: 48,
  },
  iconTileCenter: {
    alignSelf: 'center',
  },
  subtitle: {
    color: theme.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
  },
  textCenter: {
    textAlign: 'center',
  },
  title: {
    color: theme.textPrimary,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  topRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 4,
    minHeight: 32,
  },
  topSpacer: {
    flex: 1,
  },
  wrap: {
    marginBottom: 16,
  },
  wrapCenter: {
    alignItems: 'center',
  },
});
