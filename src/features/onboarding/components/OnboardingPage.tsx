import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

/** Full-screen onboarding step container: ground colour, safe-area padding, 24 px gutters. */
export function OnboardingPage({ children }: { children: ReactNode }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.ground, paddingTop: insets.top + 20, paddingBottom: insets.bottom + 28, paddingHorizontal: 24 }}>
      {children}
    </View>
  );
}
