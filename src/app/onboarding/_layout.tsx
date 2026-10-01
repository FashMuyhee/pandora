import { Stack } from 'expo-router';

import { useTheme } from '@/theme';

export default function OnboardingLayout() {
  const theme = useTheme();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: theme.reduceMotion ? 'fade' : 'slide_from_right',
        contentStyle: { backgroundColor: theme.colors.ground },
      }}
    />
  );
}
