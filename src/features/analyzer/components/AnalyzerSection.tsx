import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `AnalyzerSection`. */
export interface AnalyzerSectionProps {
  title: string;
  /** Line under the title. */
  note?: string;
  /** Text link on the right ("See all"). */
  action?: { label: string; onPress: () => void };
  /** Custom control on the right (the map's view toggle). */
  accessory?: ReactNode;
  children: ReactNode;
}

/** A titled block of the analyzer page. */
export function AnalyzerSection({ title, note, action, accessory, children }: AnalyzerSectionProps) {
  const theme = useTheme();
  return (
    <View style={styles.root}>
      <View style={styles.head}>
        <View style={styles.titles}>
          <Text variant="title">{title}</Text>
          {note && (
            <Text variant="caption" tone="tertiary">
              {note}
            </Text>
          )}
        </View>
        {action && (
          <Pressable accessibilityRole="link" onPress={action.onPress} hitSlop={10}>
            <Text variant="callout" color={theme.colors.accent}>
              {action.label}
            </Text>
          </Pressable>
        )}
        {accessory}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 12 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  titles: { flex: 1, gap: 2 },
});
