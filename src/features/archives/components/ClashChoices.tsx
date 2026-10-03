import type { ConflictPolicy } from 'pandora-core';
import { StyleSheet, View } from 'react-native';

import { Segmented } from '@/components/ui/Segmented';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { CLASH_CHOICES } from '../constants';

/** Props for `ClashChoices`. */
export interface ClashChoicesProps {
  /** Names that already exist at the destination. */
  names: string[];
  choices: Record<string, ConflictPolicy>;
  onChoose: (name: string, choice: ConflictPolicy) => void;
}

/** Extract with "Ask": each clashing name with Skip / Replace / Both. */
export function ClashChoices({ names, choices, onChoose }: ClashChoicesProps) {
  const theme = useTheme();
  return (
    <View style={[styles.list, { borderColor: theme.colors.border }]}>
      {names.map((name, i) => (
        <View key={name} style={[styles.row, { borderBottomWidth: i === names.length - 1 ? 0 : 1, borderBottomColor: theme.colors.separator }]}>
          <Text variant="callout" numberOfLines={1} style={styles.name}>
            {name}
          </Text>
          <View style={styles.choice}>
            <Segmented options={CLASH_CHOICES} value={choices[name] ?? 'keepBoth'} onChange={(c) => onChoose(name, c)} accessibilityLabel={`If ${name} already exists`} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { borderWidth: 1, borderRadius: 16, overflow: 'hidden' },
  row: { paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
  name: { flex: 1 },
  choice: { alignSelf: 'stretch' },
});
