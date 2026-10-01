import { Stack } from 'expo-router';

import { useTheme } from '@/theme';

/** Folder navigation stack inside the Files tab; the dock stays on top. */
export default function FilesLayout() {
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
