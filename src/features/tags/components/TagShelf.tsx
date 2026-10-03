import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import type { TagSummary } from '../hooks/useTagSummaries';

/** Props for `TagShelf`. */
export interface TagShelfProps {
  tags: TagSummary[];
  /** Opens one tag's files. */
  onOpen: (tagId: string) => void;
}

/** Home's "Tags" row: every tag in use with its count; tap one to see its files. Hidden while nothing is tagged. */
export function TagShelf({ tags, onOpen }: TagShelfProps) {
  const theme = useTheme();
  if (tags.length === 0) return null;
  return (
    <View style={styles.root}>
      <Text variant="title">Tags</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {tags.map((t) => (
          <Pressable
            key={t.id}
            accessibilityRole="button"
            accessibilityLabel={`${t.name}, ${t.count} tagged`}
            onPress={() => onOpen(t.id)}
            style={({ pressed }) => [styles.chip, { borderColor: theme.colors.border, backgroundColor: pressed ? theme.colors.pressed : theme.colors.surface }]}
          >
            <View style={[styles.dot, { backgroundColor: t.color }]} />
            <Text variant="callout">{t.name}</Text>
            <Text variant="mono" tone="tertiary">
              {t.count}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 12 },
  row: { gap: 8 },
  chip: { height: 38, paddingHorizontal: 14, borderRadius: 19, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
