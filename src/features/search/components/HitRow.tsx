import type { SearchHit } from 'pandora-core';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Touchable';
import { displayPath } from '@/features/access/utils/volumes';
import { EntryThumb } from '@/features/browse/components/entries/EntryThumb';
import { formatBytes } from '@/lib/format';
import { navigateToFolder } from '@/lib/navigation';
import { useTheme } from '@/theme';

import { hitFolder, hitPath } from '../utils/results';
import { HighlightedName } from './HighlightedName';

/** Props for `HitRow`. */
export interface HitRowProps {
  hit: SearchHit;
  /** Query to highlight in the name. */
  query: string;
}

/** One search result: thumb, highlighted name, and where it lives. Tapping opens its folder. */
export const HitRow = memo(function HitRow({ hit, query }: HitRowProps) {
  const theme = useTheme();
  const where = displayPath(hit.parentPath);
  const size = hit.entry.kind === 'file' ? ` · ${formatBytes(hit.entry.size)}` : '';
  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={`${hit.entry.name}, in ${where}`}
      onPress={() => navigateToFolder(hitFolder(hit))}
      style={[styles.row, { borderBottomColor: theme.colors.separator }]}
    >
      <EntryThumb entry={hit.entry} path={hitPath(hit)} />
      <View style={styles.text}>
        <HighlightedName name={hit.entry.name} query={query} />
        <Text variant="caption" tone="tertiary" numberOfLines={1}>
          {where}
          {size}
        </Text>
      </View>
    </Touchable>
  );
});

const styles = StyleSheet.create({
  row: { height: 62, flexDirection: 'row', alignItems: 'center', gap: 14, borderBottomWidth: 1 },
  text: { flex: 1, minWidth: 0, gap: 3 },
});
