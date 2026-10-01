import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `SuggestedFolders`. */
export interface SuggestedFoldersProps {
  /** Folder names not granted yet. */
  names: string[];
  /** Opens the picker at the named folder. */
  onGrant: (name: string) => void;
}

/** "Suggested" row of "+ Documents" style chips for one-tap grants. */
export function SuggestedFolders({ names, onGrant }: SuggestedFoldersProps) {
  const theme = useTheme();
  if (names.length === 0) return null;
  return (
    <>
      <Text variant="callout" tone="secondary" style={[styles.label, { fontFamily: theme.type.label.fontFamily }]}>
        Suggested
      </Text>
      <View style={styles.row}>
        {names.map((name) => (
          <Pressable
            key={name}
            accessibilityRole="button"
            accessibilityLabel={`Grant ${name}`}
            onPress={() => onGrant(name)}
            style={({ pressed }) => [
              styles.chip,
              { borderColor: theme.colors.border, backgroundColor: pressed ? theme.colors.surfaceRaised : theme.colors.surface },
            ]}
          >
            <Icon name="plus" size={16} color={theme.colors.text} strokeWidth={2} />
            <Text variant="body" style={styles.name}>
              {name}
            </Text>
          </Pressable>
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  label: { marginTop: 22 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  chip: { height: 38, paddingLeft: 10, paddingRight: 14, borderRadius: 19, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { fontSize: 14 },
});
