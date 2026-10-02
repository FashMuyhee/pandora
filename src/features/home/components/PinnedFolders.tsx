import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Touchable';
import type { Pin } from '@/features/pins/types';
import { basename, kindIcon, kindOf } from '@/lib/files';
import { useTheme } from '@/theme';

import { pinLocation } from '../utils/pinLabels';

/** Props for `PinnedFolders`. */
export interface PinnedFoldersProps {
  pins: Pin[];
  /** Opens a pin: the folder itself, or the folder holding a pinned file. */
  onOpen: (pin: Pin) => void;
}

/** "Pinned" list on Home: folders and files pinned from the Actions sheet. */
export function PinnedFolders({ pins, onOpen }: PinnedFoldersProps) {
  const theme = useTheme();
  return (
    <View>
      <Text variant="title" style={styles.title}>
        Pinned
      </Text>
      {pins.length === 0 && (
        <Text variant="caption" tone="tertiary" style={styles.empty}>
          Long-press a file or folder, open More and tap Pin to keep it here.
        </Text>
      )}
      {pins.map((pin) => {
        const name = basename(pin.path);
        const kind = pin.folder ? 'folder' : kindOf({ name, kind: 'file' });
        return (
          <Touchable
            key={pin.path}
            accessibilityRole="button"
            accessibilityLabel={`${name}, in ${pinLocation(pin.path)}`}
            onPress={() => onOpen(pin)}
            style={[styles.row, { borderBottomColor: theme.colors.separator }]}
          >
            <Icon name={kindIcon[kind]} size={22} color={pin.folder ? theme.colors.category.folder : theme.colors.kinds[kind].fg} />
            <Text variant="body" numberOfLines={1} style={styles.name}>
              {name}
            </Text>
            <Text variant="caption" tone="tertiary" numberOfLines={1} style={styles.hint}>
              {pinLocation(pin.path)}
            </Text>
          </Touchable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  title: { marginBottom: 6 },
  empty: { paddingVertical: 12 },
  row: { height: 60, flexDirection: 'row', alignItems: 'center', gap: 14, borderBottomWidth: 1 },
  name: { flex: 1 },
  hint: { maxWidth: '40%' },
});
