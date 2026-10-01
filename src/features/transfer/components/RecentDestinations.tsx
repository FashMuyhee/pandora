import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { displayPath } from '@/features/access/utils/volumes';
import { basename, dirname } from '@/lib/files';
import { useTheme } from '@/theme';

/** Props for `RecentDestinations`. */
export interface RecentDestinationsProps {
  folders: string[];
  selected: string | null;
  onPick: (folder: string) => void;
}

/** Horizontal chips of folders recently copied or moved into. */
export function RecentDestinations({ folders, selected, onPick }: RecentDestinationsProps) {
  const theme = useTheme();
  if (folders.length === 0) return null;
  return (
    <View style={styles.root}>
      <Text variant="callout" tone="secondary" style={styles.heading}>
        Recent
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {folders.map((f) => {
          const on = f === selected;
          return (
            <Pressable
              key={f}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              onPress={() => onPick(f)}
              style={[styles.chip, { backgroundColor: on ? theme.colors.accentSoft : theme.colors.surface, borderColor: on ? theme.colors.accent : theme.colors.border }]}
            >
              <Icon name="folder" size={18} color={theme.colors.kinds.folder.fg} />
              <View>
                <Text variant="callout" style={{ fontFamily: theme.type.label.fontFamily }} numberOfLines={1}>
                  {basename(f)}
                </Text>
                <Text variant="micro" tone="tertiary" numberOfLines={1}>
                  {displayPath(dirname(f)).replace(/\//g, ' / ')}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 8 },
  heading: { fontWeight: '600' },
  chips: { gap: 8 },
  chip: { height: 44, paddingLeft: 10, paddingRight: 14, borderRadius: 22, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 8, maxWidth: 220 },
});
