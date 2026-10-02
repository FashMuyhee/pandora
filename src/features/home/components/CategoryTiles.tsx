import type { CategoryScan, FileCategory } from 'pandora-core';
import { StyleSheet, View } from 'react-native';

import { formatBytes, formatCount } from '@/lib/format';
import { useTheme } from '@/theme';

import { CategoryTile } from './CategoryTile';

/** Props for `CategoryTiles`. */
export interface CategoryTilesProps {
  scan: CategoryScan | null;
  /** Opens the list of every file in a category. */
  onOpenCategory: (kind: FileCategory) => void;
}

/** "1,204 · 3.2 GB" for a category, or "—" before the first scan. */
const subtitle = (c: { files: number; bytes: number } | undefined) => (c ? `${formatCount(c.files)} · ${formatBytes(c.bytes)}` : '—');

/** Photos (tall) beside Videos and Documents, each opening every file of its category (matching its totals). */
export function CategoryTiles({ scan, onOpenCategory }: CategoryTilesProps) {
  const c = useTheme().colors.category;
  return (
    <View style={styles.row}>
      <CategoryTile title="Photos" icon="image" color={c.photos} sub={subtitle(scan?.photos)} onPress={() => onOpenCategory('photos')} preview={scan?.photos.latestPath} tall />
      <View style={styles.column}>
        <CategoryTile title="Videos" icon="video" color={c.videos} sub={subtitle(scan?.videos)} onPress={() => onOpenCategory('videos')} preview={scan?.videos.latestPath} video />
        <CategoryTile title="Documents" icon="document" color={c.documents} sub={subtitle(scan?.documents)} onPress={() => onOpenCategory('documents')} latestFile={scan?.documents.latestPath} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10 },
  column: { flex: 1, gap: 10 },
});
