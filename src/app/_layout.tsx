import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BlankStack } from 'react-native-screen-transitions/expo-router';

import { useStorageAccess } from '@/features/access/hooks/useStorageAccess';
import { useIncomingIntents } from '@/features/inbox/hooks/useIncomingIntents';
import { useOnboarded } from '@/features/onboarding/hooks/useOnboarded';
import { AppLockGate } from '@/features/security/components/AppLockGate';
import { useAppLock } from '@/features/security/hooks/useAppLock';
import { useLiveRescan } from '@/features/storage/hooks/useLiveRescan';
import { useScanOnLaunch } from '@/features/storage/hooks/useScanOnLaunch';
import { crossFade, rise, slide } from '@/lib/transitions';
import { ThemeProvider, useTheme } from '@/theme';

// Geist / Geist Mono are embedded at build time (expo-font plugin), so they are
// available on the first frame; the splash only waits for the first layout.
SplashScreen.preventAutoHideAsync();

/**
 * Root stack: the app when onboarded, onboarding otherwise. Also syncs system bars to the theme and
 * opens files other apps share with Pandora or open in it.
 */
function RootStack() {
  const theme = useTheme();
  const onboarded = useOnboarded();
  const { locked } = useAppLock();
  const { allFiles } = useStorageAccess();
  // While the lock screen covers the app, screen readers must not reach (and press) what's under it.
  const hidden = onboarded && locked;
  useIncomingIntents(onboarded);
  // Refresh the storage index once on launch so files added elsewhere show up right away.
  useScanOnLaunch(onboarded && allFiles);
  // ...and again whenever another app adds files while Pandora is open.
  useLiveRescan(onboarded && allFiles);

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(theme.colors.ground);
  }, [theme.colors.ground]);

  return (
    <>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      <View style={styles.stack} importantForAccessibility={hidden ? 'no-hide-descendants' : 'auto'} accessibilityElementsHidden={hidden}>
        <BlankStack screenOptions={slide(theme)}>
          <BlankStack.Protected guard={onboarded}>
            <BlankStack.Screen name="(tabs)" />
            <BlankStack.Screen name="search" options={rise(theme)} />
            <BlankStack.Screen name="folder" />
            <BlankStack.Screen name="category" />
            <BlankStack.Screen name="duplicates" />
            <BlankStack.Screen name="archive" />
            <BlankStack.Screen name="receive" options={rise(theme)} />
            <BlankStack.Screen name="analyzer" />
            <BlankStack.Screen name="apps/index" />
            <BlankStack.Screen name="apps/[pkg]" />
            <BlankStack.Screen name="trash" />
            <BlankStack.Screen name="wifi" />
            <BlankStack.Screen name="vault/index" />
            <BlankStack.Screen name="vault/recovery" />
            <BlankStack.Screen name="vault/reset" />
            <BlankStack.Screen name="viewer" options={crossFade(theme)} />
            <BlankStack.Screen name="operations/index" />
            <BlankStack.Screen name="operations/[id]" />
            <BlankStack.Screen name="settings/index" />
            <BlankStack.Screen name="settings/appearance" />
            <BlankStack.Screen name="settings/security" />
            <BlankStack.Screen name="settings/files" />
            <BlankStack.Screen name="settings/passcode" />
            <BlankStack.Screen name="settings/about" />
            <BlankStack.Screen name="settings/backup" />
          </BlankStack.Protected>
          <BlankStack.Protected guard={!onboarded}>
            <BlankStack.Screen name="onboarding" />
          </BlankStack.Protected>
        </BlankStack>
      </View>
      {onboarded && <AppLockGate />}
    </>
  );
}

/** App entry: gesture root, theme provider, and the splash hidden after the first layout. */
export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }} onLayout={() => SplashScreen.hideAsync()}>
      <ThemeProvider>
        <RootStack />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  stack: { flex: 1 },
});
