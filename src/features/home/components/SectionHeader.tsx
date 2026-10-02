import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `SectionHeader`. */
export interface SectionHeaderProps {
  title: string;
  /** Shows a "View all" link when set. */
  onViewAll?: () => void;
}

/** Home section title ("Recent", "Favourites") with an optional "View all" link. */
export function SectionHeader({ title, onViewAll }: SectionHeaderProps) {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      <Text variant="title" accessibilityRole="header">
        {title}
      </Text>
      {onViewAll && (
        <Pressable accessibilityRole="button" accessibilityLabel={`View all ${title.toLowerCase()}`} onPress={onViewAll} hitSlop={10}>
          {({ pressed }) => (
            <Text variant="callout" color={theme.colors.accent} style={{ opacity: pressed ? 0.6 : 1, fontFamily: theme.type.label.fontFamily }}>
              View all
            </Text>
          )}
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
});
