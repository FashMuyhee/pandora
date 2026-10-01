import { StyleSheet, View } from 'react-native';

import { Group } from '@/components/ui/Group';
import { Text } from '@/components/ui/Text';
import type { GrantedFolder } from '@/features/access/types';
import { plural } from '@/lib/format';
import { useTheme } from '@/theme';

import { AddFolderRow } from './AddFolderRow';
import { GrantedFolderRow } from './GrantedFolderRow';

/** Props for `GrantedFoldersCard`. */
export interface GrantedFoldersCardProps {
  folders: GrantedFolder[];
  /** Item counts by URI (-1: access lost). */
  counts: Record<string, number>;
  onAdd: () => void;
  onRemove: (uri: string) => void;
}

/** "Granted" heading with a count, the granted folder rows (or an empty note) and "Add a folder". */
export function GrantedFoldersCard({ folders, counts, onAdd, onRemove }: GrantedFoldersCardProps) {
  const theme = useTheme();
  return (
    <>
      <View style={styles.heading}>
        <Text variant="callout" tone="secondary" style={{ fontFamily: theme.type.label.fontFamily }}>
          Granted
        </Text>
        <Text variant="mono" tone="tertiary">
          {plural(folders.length, 'folder')}
        </Text>
      </View>
      <Group style={styles.card}>
        {folders.length === 0 ? (
          <Text variant="bodyRegular" tone="tertiary" style={[styles.empty, { borderBottomColor: theme.colors.separator }]}>
            No folders yet. Pick one above or add your own.
          </Text>
        ) : (
          folders.map((f) => <GrantedFolderRow key={f.uri} folder={f} count={counts[f.uri] ?? -1} onRemove={() => onRemove(f.uri)} />)
        )}
        <AddFolderRow onPress={onAdd} />
      </Group>
    </>
  );
}

const styles = StyleSheet.create({
  heading: { marginTop: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  card: { marginTop: 10 },
  empty: { padding: 18, fontSize: 14, borderBottomWidth: 1 },
});
