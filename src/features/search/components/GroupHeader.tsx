import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { PREVIEW_COUNT } from '../constants';
import type { SearchGroup } from '../types';

/** Props for `GroupHeader`. */
export interface GroupHeaderProps {
  group: SearchGroup;
  count: number;
  expanded: boolean;
  onToggle: (group: SearchGroup) => void;
}

/** Result section header with its count and a Show all / Show less toggle. */
export const GroupHeader = memo(function GroupHeader({ group, count, expanded, onToggle }: GroupHeaderProps) {
  const theme = useTheme();
  return (
    <View accessibilityRole="header" style={styles.row}>
      <Text variant="callout" style={{ fontFamily: theme.type.label.fontFamily }}>
        {group}{' '}
        <Text variant="mono" tone="tertiary">
          {count}
        </Text>
      </Text>
      {count > PREVIEW_COUNT && (
        <Pressable accessibilityRole="button" onPress={() => onToggle(group)} style={styles.toggle}>
          <Text variant="callout" color={theme.colors.accent}>
            {expanded ? 'Show less' : `Show all ${count}`}
          </Text>
        </Pressable>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 16, paddingBottom: 2 },
  toggle: { height: 32, justifyContent: 'center' },
});
