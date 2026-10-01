import { BlankStack } from 'react-native-screen-transitions/expo-router';

import { slide } from '@/lib/transitions';
import { useTheme } from '@/theme';

/** Onboarding stack: Welcome → Access (→ Choose folders) → Notifications, with slide transitions. */
export default function OnboardingLayout() {
  const theme = useTheme();
  return <BlankStack screenOptions={slide(theme)} />;
}
