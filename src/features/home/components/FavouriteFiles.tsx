import type { SearchHit } from 'pandora-core';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';

import { RecentFileCard } from './RecentFileCard';
import { SectionHeader } from './SectionHeader';

/** Cards per row, matching the Recent row. */
const PER_ROW = 3;

/** Props for `FavouriteFiles`. */
export interface FavouriteFilesProps {
  /** Favourites, newest first. */
  hits: SearchHit[];
  /** Opens a file in its viewer (or its folder). */
  onOpen: (hit: SearchHit) => void;
  /** Opens the full list. */
  onViewAll: () => void;
}

/** "Favourites" on Home: files hearted in a viewer, as preview cards in rows of three. */
export function FavouriteFiles({ hits, onOpen, onViewAll }: FavouriteFilesProps) {
  const rows: SearchHit[][] = [];
  for (let i = 0; i < hits.length; i += PER_ROW) rows.push(hits.slice(i, i + PER_ROW));
  return (
    <View style={styles.section}>
      <SectionHeader title="Favourites" onViewAll={hits.length > 0 ? onViewAll : undefined} />
      {hits.length === 0 && (
        <Text variant="caption" tone="tertiary">
          Tap the heart while viewing a picture or playing a song to keep it here.
        </Text>
      )}
      {rows.map((row) => (
        <View key={row[0]!.parentPath + '/' + row[0]!.entry.name} style={styles.row}>
          {row.map((hit) => (
            <RecentFileCard key={`${hit.parentPath}/${hit.entry.name}`} hit={hit} onOpen={onOpen} />
          ))}
          {/* Empty slots keep a short last row at the same card width. */}
          {Array.from({ length: PER_ROW - row.length }, (_, i) => (
            <View key={i} style={styles.spacer} />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 14 },
  row: { flexDirection: 'row', gap: 10 },
  spacer: { flex: 1, flexBasis: 0 },
});
