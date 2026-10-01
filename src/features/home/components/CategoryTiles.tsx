import type { CategoryScan } from 'pandora-core';
import { StyleSheet, View } from 'react-native';

import { formatBytes, formatCount } from '@/lib/format';
import { useTheme } from '@/theme';

import { CategoryTile } from './CategoryTile';

/** Props for `CategoryTiles`. */
export interface CategoryTilesProps {
  scan: CategoryScan | null;
  /** Opens a folder under internal storage by name. */
  onOpenFolder: (name: string) => void;
}

/** "1,204 · 3.2 GB" for a category, or "—" before the first scan. */
const subtitle = (c: { files: number; bytes: number } | undefined) => (c ? `${formatCount(c.files)} · ${formatBytes(c.bytes)}` : '—');

/** Photos (tall) beside Videos and Documents, each opening its usual folder. */
export function CategoryTiles({ scan, onOpenFolder }: CategoryTilesProps) {
  const c = useTheme().colors.category;
  return (
    <View style={styles.row}>
      <CategoryTile title="Photos" icon="image" color={c.photos} sub={subtitle(scan?.photos)} onPress={() => onOpenFolder('DCIM')} preview={scan?.photos.latestPath} tall />
      <View style={styles.column}>
        <CategoryTile title="Videos" icon="video" color={c.videos} sub={subtitle(scan?.videos)} onPress={() => onOpenFolder('Movies')} preview={scan?.videos.latestPath} video />
        <CategoryTile title="Documents" icon="document" color={c.documents} sub={subtitle(scan?.documents)} onPress={() => onOpenFolder('Documents')} latestFile={scan?.documents.latestPath} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10 },
  column: { flex: 1, gap: 10 },
});
