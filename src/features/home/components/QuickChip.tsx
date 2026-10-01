import { StyleSheet } from 'react-native';

import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Touchable';
import { useTheme } from '@/theme';

/** Props for `QuickChip`. */
export interface QuickChipProps {
  label: string;
  icon: IconName;
  /** Icon colour. */
  color: string;
  /** Formatted count shown after the label, when known. */
  count?: string;
  onPress: () => void;
}

/** 40 px outlined chip with a coloured icon, label and optional count. */
export function QuickChip({ label, icon, color, count, onPress }: QuickChipProps) {
  const theme = useTheme();
  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={count ? `${label}, ${count}` : label}
      onPress={onPress}
      style={[styles.chip, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
    >
      <Icon name={icon} size={16} color={color} />
      <Text variant="callout">{label}</Text>
      {count && (
        <Text variant="callout" tone="tertiary" tabular>
          {count}
        </Text>
      )}
    </Touchable>
  );
}

const styles = StyleSheet.create({
  chip: { height: 40, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
});
