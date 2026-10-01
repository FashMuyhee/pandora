import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';

/** Props for `JobSection`. */
export interface JobSectionProps {
  title: string;
  count: number;
  children: ReactNode;
}

/**
 * Titled group of queue rows ("Queued 2"). The container stays mounted (empty) when there are no
 * rows, so groups appearing and disappearing never shift native view indexes (Fabric crash).
 */
export function JobSection({ title, count, children }: JobSectionProps) {
  if (count === 0) return <View collapsable={false} />;
  return (
    <View collapsable={false} accessibilityLabel={title} style={styles.section}>
      <View style={styles.head}>
        <Text variant="callout" tone="secondary" accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        <Text variant="mono" tone="tertiary">
          {count}
        </Text>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { paddingHorizontal: 20 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: 18, paddingBottom: 2 },
  title: { fontWeight: '600' },
});
