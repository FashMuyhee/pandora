import { Pressable, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/ui/Icon';
import { useTheme } from '@/theme';

import type { ToolsView } from '../constants';

const OPTIONS: { value: ToolsView; icon: IconName; label: string }[] = [
  { value: 'grid', icon: 'grid', label: 'Grid view' },
  { value: 'list', icon: 'list', label: 'List view' },
];

/** Props for `ViewToggle`. */
export interface ViewToggleProps {
  value: ToolsView;
  onChange: (view: ToolsView) => void;
}

/** Two-icon pill toggle between grid and list. */
export function ViewToggle({ value, onChange }: ViewToggleProps) {
  const theme = useTheme();
  return (
    <View accessibilityRole="radiogroup" style={[styles.track, { backgroundColor: theme.colors.control, borderColor: theme.colors.border }]}>
      {OPTIONS.map((o) => {
        const on = value === o.value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="radio"
            accessibilityLabel={o.label}
            accessibilityState={{ checked: on }}
            onPress={() => onChange(o.value)}
            style={[styles.option, { backgroundColor: on ? theme.colors.primary : 'transparent' }]}
          >
            <Icon name={o.icon} size={17} color={on ? theme.colors.onPrimary : theme.colors.textSecondary} strokeWidth={2} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', padding: 3, borderRadius: 22, borderWidth: 1 },
  option: { width: 38, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});
