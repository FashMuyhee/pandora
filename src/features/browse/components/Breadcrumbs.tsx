import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';

import type { Crumb } from '../types';

/** Props for `Breadcrumbs`. */
export interface BreadcrumbsProps {
  crumbs: Crumb[];
  /** Name of the folder on screen, shown last and not tappable. */
  current: string;
  /** Called with an ancestor's path when its crumb is tapped. */
  onNavigate: (path: string) => void;
}

/** "Internal / Download / Current" path line above the folder title. */
export function Breadcrumbs({ crumbs, current, onNavigate }: BreadcrumbsProps) {
  if (crumbs.length === 0) return null;
  return (
    <View accessibilityRole="toolbar" accessibilityLabel="Path" style={styles.row}>
      {crumbs.map((c) => (
        <View key={c.target ?? c.label} style={styles.crumb}>
          <Pressable accessibilityRole="link" disabled={!c.target} hitSlop={8} onPress={() => c.target && onNavigate(c.target)}>
            <Text variant="subhead" tone="tertiary">
              {c.label}
            </Text>
          </Pressable>
          <Text variant="subhead" tone="tertiary">
            /
          </Text>
        </View>
      ))}
      <Text variant="subhead" tone="secondary">
        {current}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  crumb: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
