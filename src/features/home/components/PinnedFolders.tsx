import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Touchable';
import { useTheme } from '@/theme';

import { PINNED_FOLDERS } from '../constants';

/** "Pinned" list of shortcut folders on Home. */
export function PinnedFolders({ onOpenFolder }: { onOpenFolder: (name: string) => void }) {
  const theme = useTheme();
  return (
    <View>
      <Text variant="title" style={styles.title}>
        Pinned
      </Text>
      {PINNED_FOLDERS.map((p) => (
        <Touchable
          key={p.name}
          accessibilityRole="button"
          onPress={() => onOpenFolder(p.name)}
          style={[styles.row, { borderBottomColor: theme.colors.separator }]}
        >
          <Icon name="folder" size={22} color={theme.colors.category.folder} />
          <Text variant="body" style={styles.name}>
            {p.name}
          </Text>
          <Text variant="caption" tone="tertiary">
            {p.hint}
          </Text>
        </Touchable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  title: { marginBottom: 6 },
  row: { height: 60, flexDirection: 'row', alignItems: 'center', gap: 14, borderBottomWidth: 1 },
  name: { flex: 1 },
});
