import { BlankStack } from 'react-native-screen-transitions/expo-router';

import { slide } from '@/lib/transitions';
import { useTheme } from '@/theme';

export default function OnboardingLayout() {
  const theme = useTheme();
  return <BlankStack screenOptions={slide(theme)} />;
}
