import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';

import { SwitchKnob } from './SwitchKnob';
import { Text } from './Text';
import { Touchable } from './Touchable';

/** Props for `SwitchRow`. */
export interface SwitchRowProps {
  title: string;
  subtitle?: string;
  value: boolean;
  onChange: (value: boolean) => void;
  /** Last row in its group: no bottom separator. */
  last?: boolean;
}

/** Row with a title, optional subtitle and a trailing switch; tapping anywhere toggles it. */
export function SwitchRow({ title, subtitle, value, onChange, last }: SwitchRowProps) {
  const theme = useTheme();
  return (
    <Touchable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={title}
      onPress={() => onChange(!value)}
      style={[
        styles.row,
        { paddingHorizontal: theme.space.lg, borderBottomWidth: last ? 0 : 1, borderBottomColor: theme.colors.separator },
      ]}
    >
      <View style={styles.text}>
        <Text variant="body">{title}</Text>
        {subtitle ? (
          <Text variant="caption" tone="tertiary">
            {subtitle}
          </Text>
        ) : null}
      </View>
      <SwitchKnob on={value} />
    </Touchable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 56, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { flex: 1, gap: 2 },
});
