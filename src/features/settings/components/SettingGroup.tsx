import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';

import { Group } from '@/components/ui/Group';
import { Text } from '@/components/ui/Text';

/** Props for `SettingGroup`. */
export interface SettingGroupProps {
  children: ReactNode;
  /** Explanation under the control. */
  caption?: string;
  /** Space between children in px (default 12). */
  gap?: number;
}

/** Padded card holding a control (picker, segmented) with an optional caption. */
export function SettingGroup({ children, caption, gap = 12 }: SettingGroupProps) {
  return (
    <Group style={[styles.card, { gap }]}>
      {children}
      {caption && (
        <Text variant="caption" tone="tertiary" style={styles.caption}>
          {caption}
        </Text>
      )}
    </Group>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16 },
  caption: { lineHeight: 17 },
});
