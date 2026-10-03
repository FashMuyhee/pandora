import { Pressable, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/ui/Icon';
import { useTheme } from '@/theme';

import type { AnalyzerView } from '../constants';

const VIEWS: { value: AnalyzerView; icon: IconName; label: string }[] = [
  { value: 'treemap', icon: 'analyzer', label: 'Treemap' },
  { value: 'sunburst', icon: 'sunburst', label: 'Sunburst' },
];

/** Treemap / sunburst switch for the analyzer's map. */
export function MapViewToggle({ view, onView }: { view: AnalyzerView; onView: (view: AnalyzerView) => void }) {
  const theme = useTheme();
  return (
    <View accessibilityRole="radiogroup" style={[styles.toggle, { backgroundColor: theme.colors.control }]}>
      {VIEWS.map((v) => {
        const on = view === v.value;
        return (
          <Pressable
            key={v.value}
            accessibilityRole="radio"
            accessibilityLabel={v.label}
            accessibilityState={{ checked: on }}
            onPress={() => onView(v.value)}
            style={[styles.option, { backgroundColor: on ? theme.colors.primary : 'transparent' }]}
          >
            <Icon name={v.icon} size={16} color={on ? theme.colors.onPrimary : theme.colors.textSecondary} strokeWidth={2} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  toggle: { flexDirection: 'row', padding: 3, borderRadius: 18 },
  option: { width: 34, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
});
