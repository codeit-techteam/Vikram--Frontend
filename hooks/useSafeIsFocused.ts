import { useContext, useEffect, useState } from 'react';
import {
  NavigationContainerRefContext,
  NavigationContext,
} from 'expo-router/react-navigation';

type FocusableNav = {
  isFocused: () => boolean;
  addListener: (type: 'focus' | 'blur', callback: () => void) => () => void;
};

/**
 * Focus state that never throws when NavigationContainer is briefly unavailable
 * (e.g. during auth redirects / tab transitions).
 */
export function useSafeIsFocused(defaultFocused = true): boolean {
  const navigation = useContext(NavigationContext);
  const root = useContext(NavigationContainerRefContext);
  const nav = (navigation ?? root) as FocusableNav | null;
  const [isFocused, setIsFocused] = useState(() =>
    nav ? Boolean(nav.isFocused()) : defaultFocused,
  );

  useEffect(() => {
    if (!nav) {
      setIsFocused(defaultFocused);
      return;
    }

    setIsFocused(nav.isFocused());
    const unsubFocus = nav.addListener('focus', () => setIsFocused(true));
    const unsubBlur = nav.addListener('blur', () => setIsFocused(false));
    return () => {
      unsubFocus();
      unsubBlur();
    };
  }, [nav, defaultFocused]);

  return isFocused;
}

type RootNavState = {
  index?: number;
  routes?: { name?: string; state?: RootNavState }[];
};

type RootNavRef = {
  getRootState?: () => RootNavState | undefined;
  addListener?: (type: 'state', cb: () => void) => () => void;
};

/** Focused route name at the root stack (e.g. `(tabs)`, `checkout`, `search`). */
function getFocusedRootRouteName(state: RootNavState | undefined): string | undefined {
  if (!state?.routes?.length) return undefined;
  const index = state.index ?? 0;
  return state.routes[index]?.name;
}

/**
 * True when the root stack is focused on the tab navigator
 * (no checkout / product / search / etc. above tabs).
 * Uses the focused route name — index alone is unreliable across Expo Router 58
 * state shapes and previously let Android "exit app" fire on Checkout.
 * Never calls usePathname — safe during NavigationContainer gaps.
 */
export function useIsAtTabRoot(): boolean {
  const root = useContext(NavigationContainerRefContext) as RootNavRef | null;
  const [atTabRoot, setAtTabRoot] = useState(true);

  useEffect(() => {
    if (!root?.getRootState) {
      setAtTabRoot(true);
      return;
    }

    const sync = () => {
      try {
        const state = root.getRootState?.();
        const focused = getFocusedRootRouteName(state);
        // Only treat the tabs group as "tab root". Anything else (checkout, …)
        // must not trigger the Android exit-app handler.
        setAtTabRoot(focused === '(tabs)');
      } catch {
        // Fail closed for exit-app: never assume tab root on error.
        setAtTabRoot(false);
      }
    };

    sync();
    const unsub = root.addListener?.('state', sync);
    return () => {
      unsub?.();
    };
  }, [root]);

  return atTabRoot;
}
