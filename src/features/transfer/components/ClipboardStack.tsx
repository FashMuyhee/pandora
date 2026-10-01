import { StyleSheet, View } from 'react-native';

import { EntryThumb } from '@/features/browse/components/entries/EntryThumb';
import { useTheme } from '@/theme';

import type { ClipboardItem } from '../types';

/** Tilts of the stacked thumbnails, back to front (PasteBar artboard). */
const TILT = ['-8deg', '4deg', '0deg'];

/** Up to three overlapping, slightly tilted thumbnails of what's on the clipboard. */
export function ClipboardStack({ items }: { items: ClipboardItem[] }) {
  const theme = useTheme();
  const shown = items.slice(0, 3);
  return (
    <View aria-hidden style={styles.root}>
      {shown.map((it, i) => (
        <View
          key={it.path}
          style={[
            styles.card,
            { left: i * 7, top: i === 1 ? 4 : 6, borderColor: theme.colors.sheet, transform: [{ rotate: TILT[3 - shown.length + i] ?? '0deg' }] },
          ]}
        >
          <EntryThumb entry={it.entry} path={it.path} size={32} radius={9} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: 46, height: 44 },
  card: { position: 'absolute', borderWidth: 2, borderRadius: 11 },
});
