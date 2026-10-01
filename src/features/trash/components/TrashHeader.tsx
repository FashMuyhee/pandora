import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton } from '@/components/ui/BackButton';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `TrashHeader`. */
export interface TrashHeaderProps {
  /** Show the Select all pill (the trash has items). */
  canSelect: boolean;
  allSelected: boolean;
  onToggleAll: () => void;
}

/** Back button with a Select all pill, then the "Tools / Trash" breadcrumb and title. */
export function TrashHeader({ canSelect, allSelected, onToggleAll }: TrashHeaderProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View>
      <View style={[styles.bar, { paddingTop: insets.top + 16, height: insets.top + 64 }]}>
        <BackButton />
        {canSelect && (
          <Pressable
            accessibilityRole="button"
            onPress={onToggleAll}
            style={({ pressed }) => [styles.pill, { backgroundColor: pressed ? theme.colors.surfaceRaised : theme.colors.control }]}
          >
            <Text variant="callout" style={{ fontFamily: theme.type.label.fontFamily }}>
              {allSelected ? 'Deselect all' : 'Select all'}
            </Text>
          </Pressable>
        )}
      </View>
      <View style={styles.titles}>
        <Text variant="subhead" tone="tertiary">
          Tools / Trash
        </Text>
        <Text variant="largeTitle" accessibilityRole="header" style={styles.title}>
          Trash
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 0, paddingRight: 8 },
  pill: { height: 36, paddingHorizontal: 14, borderRadius: 18, justifyContent: 'center' },
  titles: { paddingHorizontal: 8, paddingTop: 10, paddingBottom: 16 },
  title: { marginTop: 4 },
});
