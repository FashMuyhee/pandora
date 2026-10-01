import type { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

/** Scrollable tab screen: ground colour, 20 px gutters, room for the floating dock. */
export function Screen({ children, gap = 28 }: { children: ReactNode; gap?: number }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const dockClearance = theme.size.dockHeight + theme.size.dockBottom + 42;

  return (
    <ScrollView
      style={{ backgroundColor: theme.colors.ground }}
      contentContainerStyle={[
        styles.content,
        {
          gap,
          paddingTop: insets.top + theme.space.xl,
          paddingBottom: insets.bottom + dockClearance,
          paddingHorizontal: theme.space.gutter,
        },
      ]}
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1 },
});
