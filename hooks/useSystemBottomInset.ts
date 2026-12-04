import { Platform } from 'react-native';
import { initialWindowMetrics, useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Breathing room below tab labels when the OS reports no bottom inset.
 * Real navigation-bar / home-indicator insets are always preferred.
 */
const MIN_BOTTOM_INSET = Platform.OS === 'android' ? 24 : 8;

/**
 * Bottom space the system navigation bar or home indicator occupies.
 * Uses the live inset, the window's initial inset, and a small floor so
 * Android edge-to-edge never paints controls under the gesture bar.
 */
export function useSystemBottomInset(): number {
  const insets = useSafeAreaInsets();
  const initialBottom = initialWindowMetrics?.insets.bottom ?? 0;
  return Math.max(insets.bottom, initialBottom, MIN_BOTTOM_INSET);
}
