import { Pressable, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/ui/Icon';

import { VIEWER_COLORS } from '../constants';

/** One button of the viewer's bottom bar. */
export interface ViewerAction {
  label: string;
  icon: IconName;
  /** Missing: drawn dimmed ("coming soon"). */
  onPress?: () => void;
  destructive?: boolean;
  /** Toggle buttons only: on (filled icon in `VIEWER_COLORS.favourite`). Leave undefined for plain buttons. */
  active?: boolean;
}

/** Floating glass bar of round actions at the bottom of the viewer (Share, Favourite, Open with, Details, Delete). */
export function ViewerActionBar({ actions }: { actions: ViewerAction[] }) {
  return (
    <View style={[styles.bar, { backgroundColor: VIEWER_COLORS.dock.background, borderColor: VIEWER_COLORS.dock.border }]}>
      {actions.map((a) => (
        <Pressable
          key={a.icon}
          accessibilityRole="button"
          accessibilityLabel={a.onPress ? a.label : `${a.label}, coming soon`}
          accessibilityState={a.active === undefined ? { disabled: !a.onPress } : { selected: a.active, disabled: !a.onPress }}
          disabled={!a.onPress}
          onPress={a.onPress}
          style={({ pressed }) => [styles.item, { opacity: a.onPress ? 1 : 0.4, backgroundColor: pressed ? VIEWER_COLORS.pressed : 'transparent' }]}
        >
          <Icon
            name={a.icon}
            size={22}
            color={a.destructive ? VIEWER_COLORS.danger : a.active ? VIEWER_COLORS.favourite : VIEWER_COLORS.text}
            fill={a.active ? VIEWER_COLORS.favourite : undefined}
          />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { height: 64, marginHorizontal: 16, borderRadius: 32, borderWidth: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8 },
  item: { flex: 1, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
});
