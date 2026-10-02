import type { SearchHit } from 'pandora-core';
import { StyleSheet, View } from 'react-native';


import { RecentFileCard } from './RecentFileCard';
import { SectionHeader } from './SectionHeader';

/** Props for `RecentFiles`. */
export interface RecentFilesProps {
  /** Newest files, most recent first; nothing renders while empty. */
  hits: SearchHit[];
  /** Opens the folder holding a file. */
  onOpen: (hit: SearchHit) => void;
  /** Opens the full list. */
  onViewAll: () => void;
}

/** "Recent" row on Home (Main artboard): the newest files as preview cards. */
export function RecentFiles({ hits, onOpen, onViewAll }: RecentFilesProps) {
  if (hits.length === 0) return null;
  return (
    <View style={styles.section}>
      <SectionHeader title="Recent" onViewAll={hits.length > 0 ? onViewAll : undefined} />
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
