import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  type ReactNode,
} from 'react';
import {
  Platform,
  StyleSheet,
  useWindowDimensions,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {
  BottomSheetBackdrop,
  BottomSheetFooter,
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import type {
  BottomSheetBackdropProps,
  BottomSheetFooterProps,
  BottomSheetModal as BottomSheetModalType,
} from '@gorhom/bottom-sheet';
import { useSystemBottomInset } from '@hooks/useSystemBottomInset';
import { theme } from '@constants/theme';

export type AppBottomSheetHandle = {
  present: () => void;
  dismiss: () => void;
  /** Expand to a snap index (useful when keyboard opens). */
  snapToIndex: (index: number) => void;
};

type AppBottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
  /** Content-based height (default). Disable when using fixed snapPoints. */
  enableDynamicSizing?: boolean;
  snapPoints?: (string | number)[];
  /** Cap for dynamic height — default ~90% of window. */
  maxDynamicContentSize?: number;
  scrollable?: boolean;
  /** Fixed footer rendered above the home indicator. */
  footer?: ReactNode;
  name?: string;
  dismissOnBackdropPress?: boolean;
  enablePanDownToClose?: boolean;
  keyboardBehavior?: 'interactive' | 'extend' | 'fillParent';
  contentContainerStyle?: StyleProp<ViewStyle>;
  backgroundStyle?: StyleProp<ViewStyle>;
};

const DEFAULT_KEYBOARD_BEHAVIOR =
  Platform.OS === 'ios' ? 'extend' : 'interactive';

/**
 * Shared checkout/modal bottom sheet built on Gorhom `BottomSheetModal`.
 *
 * Prefer this over plain `BottomSheet` with `index={-1}` — that pattern leaves a
 * collapsed handle strip and can block touches while "closed".
 */
export const AppBottomSheet = forwardRef<AppBottomSheetHandle, AppBottomSheetProps>(
  function AppBottomSheet(
    {
      visible,
      onClose,
      children,
      enableDynamicSizing = true,
      snapPoints,
      maxDynamicContentSize,
      scrollable = false,
      footer,
      name,
      dismissOnBackdropPress = true,
      enablePanDownToClose = true,
      keyboardBehavior = DEFAULT_KEYBOARD_BEHAVIOR,
      contentContainerStyle,
      backgroundStyle,
    },
    ref,
  ) {
    const sheetRef = useRef<BottomSheetModalType>(null);
    const presentedRef = useRef(false);
    const bottomInset = useSystemBottomInset();
    const { height: windowHeight } = useWindowDimensions();

    const resolvedMaxHeight = useMemo(
      () => maxDynamicContentSize ?? Math.round(windowHeight * 0.92),
      [maxDynamicContentSize, windowHeight],
    );

    const resolvedSnapPoints = useMemo(
      () => (enableDynamicSizing ? undefined : snapPoints ?? ['50%']),
      [enableDynamicSizing, snapPoints],
    );

    const presentSheet = useCallback(() => {
      sheetRef.current?.present();
      presentedRef.current = true;
    }, []);

    const dismissSheet = useCallback(() => {
      if (!presentedRef.current) return;
      sheetRef.current?.dismiss();
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        present: presentSheet,
        dismiss: dismissSheet,
        snapToIndex: (index: number) => {
          sheetRef.current?.snapToIndex(index);
        },
      }),
      [presentSheet, dismissSheet],
    );

    useEffect(() => {
      if (!visible) {
        dismissSheet();
        return;
      }

      let cancelled = false;
      let retryTimer: ReturnType<typeof setTimeout> | undefined;
      const frame = requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (cancelled) return;
          presentSheet();
          retryTimer = setTimeout(() => {
            if (!cancelled && visible) presentSheet();
          }, 48);
        });
      });

      return () => {
        cancelled = true;
        cancelAnimationFrame(frame);
        if (retryTimer) clearTimeout(retryTimer);
      };
    }, [visible, presentSheet, dismissSheet]);

    const handleDismiss = useCallback(() => {
      presentedRef.current = false;
      onClose();
    }, [onClose]);

    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
          opacity={0.55}
          pressBehavior={dismissOnBackdropPress ? 'close' : 'none'}
        />
      ),
      [dismissOnBackdropPress],
    );

    const renderFooter = useCallback(
      (props: BottomSheetFooterProps) => {
        if (!footer) return null;
        return (
          <BottomSheetFooter {...props} bottomInset={0}>
            <View style={[styles.footer, { paddingBottom: Math.max(bottomInset, 12) }]}>
              {footer}
            </View>
          </BottomSheetFooter>
        );
      },
      [footer, bottomInset],
    );

    const paddingBottom = footer ? 100 + bottomInset : bottomInset + 12;

    const body = scrollable ? (
      <BottomSheetScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          styles.contentMin,
          { paddingBottom },
          contentContainerStyle,
        ]}>
        {children}
      </BottomSheetScrollView>
    ) : (
      <BottomSheetView
        style={[styles.content, styles.contentMin, { paddingBottom }, contentContainerStyle]}>
        {children}
      </BottomSheetView>
    );

    return (
      <BottomSheetModal
        ref={sheetRef}
        name={name}
        enableDynamicSizing={enableDynamicSizing}
        maxDynamicContentSize={resolvedMaxHeight}
        snapPoints={resolvedSnapPoints}
        enablePanDownToClose={enablePanDownToClose}
        backdropComponent={renderBackdrop}
        footerComponent={footer ? renderFooter : undefined}
        onDismiss={handleDismiss}
        keyboardBehavior={keyboardBehavior}
        keyboardBlurBehavior="restore"
        android_keyboardInputMode="adjustResize"
        enableBlurKeyboardOnGesture
        handleIndicatorStyle={styles.handle}
        backgroundStyle={[styles.background, backgroundStyle]}>
        {body}
      </BottomSheetModal>
    );
  },
);

const styles = StyleSheet.create({
  background: {
    backgroundColor: theme.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  contentMin: {
    minHeight: 12,
  },
  footer: {
    backgroundColor: theme.white,
    borderTopColor: theme.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  handle: {
    backgroundColor: theme.border,
    height: 4,
    width: 40,
  },
});
