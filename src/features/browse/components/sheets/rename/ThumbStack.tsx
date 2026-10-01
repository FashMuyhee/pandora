import type { FileEntry } from 'pandora-core';
import { StyleSheet, View } from 'react-native';

import { joinPath } from '@/lib/files';
import { useTheme } from '@/theme';

import { EntryThumb } from '../../entries/EntryThumb';

/** Props for `ThumbStack`. */
export interface ThumbStackProps {
  entries: FileEntry[];
  folderPath: string;
  /** How many thumbnails to overlap (default 3). */
  max?: number;
}

/** Overlapping 36 px thumbnails of the first few entries (Batch rename header). */
export function ThumbStack({ entries, folderPath, max = 3 }: ThumbStackProps) {
  const theme = useTheme();
  return (
    <View aria-hidden style={styles.row}>
      {entries.slice(0, max).map((e, i) => (
        <View key={e.name} style={[styles.ring, { borderColor: theme.colors.sheet, marginLeft: i === 0 ? 0 : -14 }]}>
          <EntryThumb entry={e} path={joinPath(folderPath, e.name)} size={36} radius={11} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  ring: { borderWidth: 2, borderRadius: 13 },
});
