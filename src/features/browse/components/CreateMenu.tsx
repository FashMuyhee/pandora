import { Pressable, StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import type { NewKind } from '../types';

/** Props for `CreateMenu`. */
export interface CreateMenuProps {
  /** Distance from the bottom of the screen in px. */
  bottom: number;
  onPick: (kind: NewKind) => void;
}

/** Popover above the create FAB with "New folder" and "New text file". */
export function CreateMenu({ bottom, onPick }: CreateMenuProps) {
  const theme = useTheme();
  const items: { label: string; icon: IconName; color: string; kind: NewKind }[] = [
    { label: 'New folder', icon: 'newFolder', color: theme.colors.kinds.folder.fg, kind: 'folder' },
    { label: 'New text file', icon: 'newFile', color: theme.colors.kinds.doc.fg, kind: 'file' },
  ];
  return (
    <Animated.View
      entering={theme.reduceMotion ? FadeIn : FadeIn.duration(160).springify().damping(22).stiffness(420)}
      exiting={FadeOut.duration(120)}
      accessibilityRole="menu"
      style={[
        styles.menu,
        {
          bottom,
          backgroundColor: theme.colors.sheet,
          borderColor: theme.colors.dock.border,
          boxShadow: theme.isDark ? '0 16px 40px rgba(0,0,0,0.55)' : '0 16px 40px rgba(10,10,12,0.12)',
        },
      ]}
    >
      {items.map((m) => (
        <Pressable
          key={m.label}
          accessibilityRole="menuitem"
          onPress={() => onPick(m.kind)}
          style={({ pressed }) => [styles.item, { backgroundColor: pressed ? theme.colors.pressed : 'transparent' }]}
        >
          <Icon name={m.icon} color={m.color} />
          <Text variant="body">{m.label}</Text>
        </Pressable>
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  menu: { position: 'absolute', right: 20, width: 212, padding: 6, borderRadius: 24, borderWidth: 1 },
  item: { height: 48, paddingHorizontal: 12, borderRadius: 18, flexDirection: 'row', alignItems: 'center', gap: 12 },
});
