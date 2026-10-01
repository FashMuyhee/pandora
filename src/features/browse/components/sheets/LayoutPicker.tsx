import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { LAYOUTS } from '../../constants';
import type { Layout } from '../../types';

/** Props for `LayoutPicker`. */
export interface LayoutPickerProps {
  value: Layout;
  onChange: (layout: Layout) => void;
}

/** Three large radio cards: List, Grid, Gallery. */
export function LayoutPicker({ value, onChange }: LayoutPickerProps) {
  const theme = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Layout" style={styles.row}>
      {LAYOUTS.map((l) => {
        const on = value === l.value;
        const color = on ? theme.colors.accent : theme.colors.textSecondary;
        return (
          <Pressable
            key={l.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => onChange(l.value)}
            style={[
              styles.card,
              { borderColor: on ? theme.colors.accent : theme.colors.border, backgroundColor: on ? theme.colors.accentSoft : theme.colors.surface },
            ]}
          >
            <Icon name={l.icon} size={22} color={color} />
            <Text variant="callout" color={color} style={{ fontFamily: theme.type.label.fontFamily }}>
              {l.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  card: { flex: 1, height: 80, borderRadius: 18, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', gap: 8 },
});
