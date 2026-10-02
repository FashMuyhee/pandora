import { Pressable, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { formatBytes } from '@/lib/format';
import { useTheme } from '@/theme';

import type { AnalyzerView } from '../constants';

/** Props for `AnalyzerCrumbs`. */
export interface AnalyzerCrumbsProps {
  /** Root first. */
  crumbs: { name: string; path: string }[];
  onCrumb: (path: string) => void;
  levelBytes: number;
  view: AnalyzerView;
  onView: (view: AnalyzerView) => void;
}

const VIEWS: { value: AnalyzerView; icon: IconName; label: string }[] = [
  { value: 'treemap', icon: 'analyzer', label: 'Treemap' },
  { value: 'sunburst', icon: 'sunburst', label: 'Sunburst' },
];

/** Folder path chips with the level's size, and the treemap / sunburst toggle. */
export function AnalyzerCrumbs({ crumbs, onCrumb, levelBytes, view, onView }: AnalyzerCrumbsProps) {
  const theme = useTheme();
  // Deep paths show the root and the last two folders.
  const shown = crumbs.length > 3 ? [crumbs[0]!, ...crumbs.slice(-2)] : crumbs;
  return (
    <View style={styles.row}>
      <View accessibilityRole="toolbar" accessibilityLabel="Folder path" style={styles.crumbs}>
        {shown.map((c, i) => {
          const current = i === shown.length - 1;
          return (
            <View key={c.path} style={styles.crumbWrap}>
              {i > 0 && <Icon name="chevronRight" size={14} color={theme.colors.textTertiary} strokeWidth={2} />}
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: current }}
                disabled={current}
                onPress={() => onCrumb(c.path)}
                style={[styles.crumb, { backgroundColor: current ? theme.colors.surfaceRaised : 'transparent' }]}
              >
                <Text variant="body" numberOfLines={1} tone={current ? 'primary' : 'secondary'} style={{ fontSize: 14 }}>
                  {c.name}
                </Text>
              </Pressable>
            </View>
          );
        })}
        <Text variant="mono" tone="secondary" style={styles.size}>
          {formatBytes(levelBytes)}
        </Text>
      </View>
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
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  crumbs: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 4 },
  crumbWrap: { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 1, minWidth: 0 },
  crumb: { height: 32, paddingHorizontal: 10, borderRadius: 16, justifyContent: 'center', maxWidth: 120 },
  size: { marginLeft: 6 },
  toggle: { flexDirection: 'row', padding: 3, borderRadius: 18 },
  option: { width: 34, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
});
