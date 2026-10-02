import type { SearchHit } from 'pandora-core';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';

import { RecentFileCard } from './RecentFileCard';

/** Props for `RecentFiles`. */
export interface RecentFilesProps {
  /** Newest files, most recent first; nothing renders while empty. */
  hits: SearchHit[];
  /** Opens the folder holding a file. */
  onOpen: (hit: SearchHit) => void;
}

/** "Recent" row on Home (Main artboard): the newest files as preview cards. */
export function RecentFiles({ hits, onOpen }: RecentFilesProps) {
  if (hits.length === 0) return null;
  return (
    <View style={styles.section}>
      <Text variant="title">Recent</Text>
      <View style={styles.row}>
        {hits.map((hit) => (
          <RecentFileCard key={`${hit.parentPath}/${hit.entry.name}`} hit={hit} onOpen={onOpen} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 14 },
  row: { flexDirection: 'row', gap: 10 },
});
