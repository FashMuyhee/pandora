import type { FileEntry } from 'pandora-core';
import { StyleSheet, View } from 'react-native';

import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { joinPath } from '@/lib/files';
import { useTheme } from '@/theme';

import { selectionMeta } from '../../utils/selection';
import { EntryThumb } from '../entries/EntryThumb';

/** Props for `ActionsHeader`. */
export interface ActionsHeaderProps {
  /** Selected entries (one or more). */
  entries: FileEntry[];
  /** Folder path, for the single item's thumbnail. */
  folderPath?: string;
}

/** Top of the Actions sheet: thumbnail, name (or "3 items") and a mono meta line. */
export function ActionsHeader({ entries, folderPath }: ActionsHeaderProps) {
  const theme = useTheme();
  const single = entries.length === 1 ? entries[0]! : null;
  return (
    <View style={styles.row}>
      {single ? (
        <EntryThumb entry={single} path={folderPath ? joinPath(folderPath, single.name) : undefined} size={56} radius={16} />
      ) : (
        <IconWell icon="copy" size={56} radius={16} iconSize={24} background={theme.colors.accentSoft} color={theme.colors.accent} />
      )}
      <View style={styles.text}>
        <Text variant="headline" numberOfLines={2} style={styles.name}>
          {single ? single.name : `${entries.length} items`}
        </Text>
        <Text variant="mono" tone="secondary" numberOfLines={1}>
          {selectionMeta(entries)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  text: { flex: 1, gap: 3 },
  name: { fontSize: 17, letterSpacing: -0.2 },
});
