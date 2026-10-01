import { BlankStack } from 'react-native-screen-transitions/expo-router';

import { slide } from '@/lib/transitions';
import { useTheme } from '@/theme';

/** Folder navigation stack inside the Files tab; the dock stays on top. */
export default function FilesLayout() {
  const theme = useTheme();
  return <BlankStack screenOptions={slide(theme)} />;
}
