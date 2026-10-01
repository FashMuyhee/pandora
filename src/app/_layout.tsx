import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { useOnboarded } from '@/features/onboarding/finish';
import { ThemeProvider, useTheme } from '@/theme';

// Geist / Geist Mono are embedded at build time (expo-font plugin), so they are
// available on the first frame; the splash only waits for the first layout.
SplashScreen.preventAutoHideAsync();

function RootStack() {
  const theme = useTheme();
  const onboarded = useOnboarded();

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(theme.colors.ground);
  }, [theme.colors.ground]);

  return (
    <>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: theme.reduceMotion ? 'fade' : 'slide_from_right',
          contentStyle: { backgroundColor: theme.colors.ground },
        }}
      >
        <Stack.Protected guard={onboarded}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="search" options={{ animation: theme.reduceMotion ? 'fade' : 'fade_from_bottom' }} />
          <Stack.Screen name="settings/index" />
          <Stack.Screen name="settings/appearance" />
        </Stack.Protected>
        <Stack.Protected guard={!onboarded}>
          <Stack.Screen name="onboarding" />
        </Stack.Protected>
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }} onLayout={() => SplashScreen.hideAsync()}>
      <ThemeProvider>
        <RootStack />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
