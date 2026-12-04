import { useCallback, useEffect, useState } from 'react';
import { BackHandler, Platform, StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';

import { AccountTabIcon } from '@components/account/AccountTabIcon';
import { BottomTabIcon, TAB_BAR_THEME, TabIcons } from '@components/BottomNavigation';
import { ConfirmDialog } from '@components/ui/ConfirmDialog';
import { layout } from '@constants/spacing';
import { useSystemBottomInset } from '@hooks/useSystemBottomInset';
import { typography } from '@constants/typography';
import { usePaymentRecovery } from '@hooks/usePaymentRecovery';
import { useIsAtTabRoot } from '@hooks/useSafeIsFocused';
import { useTranslation } from '@store/languageStore';
import { useOrderStore } from '@store/orderStore';

/**
 * Android back-to-exit on tab roots only.
 * Uses NavigationContainerRef (never usePathname) so Stack screens like /checkout
 * still receive a normal back press.
 */
function useAndroidTabExitHandler(onRequestExit: () => void) {
  const atTabRoot = useIsAtTabRoot();

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const backAction = () => {
      if (!atTabRoot) return false;
      onRequestExit();
      return true;
    };

    const sub = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => sub.remove();
  }, [atTabRoot, onRequestExit]);
}

export default function TabLayout() {
  const { t } = useTranslation();
  const tabBarBottomInset = useSystemBottomInset();
  const activeOrders = useOrderStore(
    (st) => st.orders.filter((o) => o.status !== 'delivered' && o.status !== 'cancelled').length,
  );
  const [exitVisible, setExitVisible] = useState(false);
  const requestExit = useCallback(() => setExitVisible(true), []);

  useAndroidTabExitHandler(requestExit);
  usePaymentRecovery();

  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: false,
          freezeOnBlur: true,
          animation: 'fade',
          tabBarActiveTintColor: TAB_BAR_THEME.active,
          tabBarInactiveTintColor: TAB_BAR_THEME.inactive,
          tabBarStyle: {
            backgroundColor: TAB_BAR_THEME.background,
            borderTopWidth: StyleSheet.hairlineWidth,
            borderTopColor: TAB_BAR_THEME.border,
            height: layout.tabBarContent + tabBarBottomInset,
            paddingBottom: tabBarBottomInset,
            paddingTop: layout.tabBarPaddingTop,
            elevation: 12,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.06,
            shadowRadius: 8,
          },
          tabBarLabelStyle: {
            ...typography.tabLabel,
            lineHeight: 14,
            marginTop: 2,
          },
          tabBarBadgeStyle: {
            backgroundColor: TAB_BAR_THEME.active,
            fontSize: 9,
          },
        }}>
        <Tabs.Screen
          name="index"
          options={{
            title: t('tabHome'),
            tabBarIcon: ({ color }) => (
              <BottomTabIcon name={TabIcons.home} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="catalog"
          options={{
            title: t('tabCatalog'),
            tabBarIcon: ({ color }) => (
              <BottomTabIcon name={TabIcons.catalog} color={color} />
            ),
          }}
        />
        {/*
          Cart is opened from the header / "View Cart" CTA, not the tab bar.
          Do NOT use href: null — Expo Router SDK 58 marks those tabs hidden and
          immediately replaces them with the initial tab, so cart never stays open.
          Hide the tab button instead while keeping the route reachable.
        */}
        <Tabs.Screen
          name="cart"
          options={{
            title: 'Cart',
            tabBarButton: () => null,
            tabBarItemStyle: { display: 'none' },
          }}
        />
        <Tabs.Screen
          name="orders"
          options={{
            title: t('tabOrders'),
            tabBarBadge: activeOrders > 0 ? activeOrders : undefined,
            tabBarIcon: ({ color }) => (
              <BottomTabIcon name={TabIcons.orders} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="account"
          options={{
            title: t('tabAccount'),
            tabBarIcon: ({ color, focused }) => (
              <AccountTabIcon focused={focused} color={String(color)} />
            ),
          }}
        />
      </Tabs>

      <ConfirmDialog
        visible={exitVisible}
        title="Exit Bajriwala?"
        message="Are you sure you want to exit the app?"
        cancelLabel="Cancel"
        confirmLabel="Exit"
        tone="default"
        icon="exit-outline"
        onCancel={() => setExitVisible(false)}
        onConfirm={() => {
          setExitVisible(false);
          BackHandler.exitApp();
        }}
      />
    </>
  );
}
