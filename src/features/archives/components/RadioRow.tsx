import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Touchable';
import { useTheme } from '@/theme';

/** Props for `RadioRow`. */
export interface RadioRowProps {
  title: string;
  /** Mono line under the title (a path). */
  detail: string;
  selected: boolean;
  onPress: () => void;
  /** Draws a chevron (opens a picker). */
  chevron?: boolean;
  last?: boolean;
}

/** One choice in a radio list on a surface (Extract artboard's "Extract to"). */
export function RadioRow({ title, detail, selected, onPress, chevron, last }: RadioRowProps) {
  const theme = useTheme();
  return (
    <Touchable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`${title}, ${detail}`}
      onPress={onPress}
      style={[
        styles.row,
        { backgroundColor: selected ? theme.colors.accentSoft : 'transparent', borderBottomWidth: last ? 0 : 1, borderBottomColor: theme.colors.separator },
      ]}
    >
      <View style={[styles.ring, { borderColor: selected ? theme.colors.accent : theme.colors.grabber }]}>
        {selected && <View style={[styles.dot, { backgroundColor: theme.colors.accent }]} />}
      </View>
      <View style={styles.text}>
        <Text variant="body">{title}</Text>
        <Text variant="mono" tone="tertiary" numberOfLines={1} ellipsizeMode="head">
          {detail}
        </Text>
      </View>
      {chevron && <Icon name="chevronRight" size={16} color={theme.colors.textTertiary} strokeWidth={2} />}
    </Touchable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 60, paddingVertical: 8, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 14 },
  ring: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5 },
  text: { flex: 1, minWidth: 0, gap: 2 },
});
