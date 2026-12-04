import { router, type Href } from 'expo-router';

const DEFAULT_FALLBACK: Href = '/(tabs)';

/** Canonical cart route inside the tab navigator (not the Stack `/cart` redirect). */
export const CART_HREF = '/(tabs)/cart' as const;

/**
 * Open the cart tab without stacking duplicate screens.
 * Prefer this over `router.push('/cart')` — the Stack redirect + SDK 58
 * `href: null` tab behavior previously made cart unreachable.
 */
export function openCart() {
  router.navigate(CART_HREF);
}

function canDismissSafely(): boolean {
  try {
    return router.canDismiss();
  } catch {
    return false;
  }
}

function canGoBackSafely(): boolean {
  try {
    return router.canGoBack();
  } catch {
    return false;
  }
}

/**
 * Close a modal or go back; falls back to replace when there is no history.
 * Prefer `back()` over `dismiss()` — dismiss targets the closest stack and can
 * tear down more than the current screen in nested Expo Router 58 trees.
 */
export function safeGoBack(fallback: Href = DEFAULT_FALLBACK) {
  if (canGoBackSafely()) {
    router.back();
    return;
  }
  if (canDismissSafely()) {
    router.dismiss();
    return;
  }
  router.replace(fallback);
}

/**
 * Leave checkout and return to cart. Never falls through to a path that can
 * dismiss the root navigator or exit the app.
 */
export function leaveCheckout() {
  try {
    if (router.canGoBack()) {
      router.back();
      return;
    }
  } catch {
    // Navigator may be mid-transition.
  }
  try {
    router.dismissTo(CART_HREF);
    return;
  } catch {
    // dismissTo unavailable / href not in history.
  }
  router.replace(CART_HREF);
}

/** After login, return to the existing tab navigator instead of remounting it. */
export function navigateToHomeAfterAuth() {
  try {
    if (canDismissSafely()) {
      router.dismissTo('/(tabs)');
      return;
    }
    if (canGoBackSafely()) {
      router.dismissAll();
      return;
    }
  } catch {
    // Navigator can be mid-transition right after OTP verify.
  }
  router.replace('/(tabs)');
}

/** Dismiss modal then navigate to a new screen. */
export function navigateFromModal(href: Href) {
  if (canDismissSafely()) {
    router.dismiss();
    setTimeout(() => router.push(href), 250);
  } else if (canGoBackSafely()) {
    router.back();
    setTimeout(() => router.push(href), 250);
  } else {
    router.replace(href);
  }
}
