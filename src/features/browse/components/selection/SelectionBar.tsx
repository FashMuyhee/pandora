import { Pressable, StyleSheet } from 'react-native';
import Animated, { FadeOutDown, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import type { FileActionButton } from '../../utils/fileActions';

/** Props for `SelectionBar`. */
export interface SelectionBarProps {
  /** Resolved buttons (see `resolveAction`). */
  actions: FileActionButton[];
}

/**
 * Floating action bar that replaces the dock in selection mode (Selection artboard): Copy, Move,
 * Share, Delete and More. Actions that aren't built yet are dimmed.
 */
export function SelectionBar({ actions }: SelectionBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Animated.View
      entering={theme.reduceMotion ? undefined : SlideInDown.springify().damping(26).stiffness(320)}
      exiting={theme.reduceMotion ? undefined : FadeOutDown.duration(140)}
      accessibilityRole="toolbar"
      style={[
        styles.bar,
        {
          bottom: insets.bottom + theme.size.dockBottom,
          // Solid: the dock's translucent fill relies on a blur this bar doesn't have.
          backgroundColor: theme.colors.sheet,
          borderColor: theme.colors.dock.border,
          boxShadow: theme.scheme === 'amoled' ? undefined : theme.isDark ? '0 16px 40px rgba(0,0,0,0.6)' : '0 10px 28px rgba(10,10,12,0.10)',
        },
      ]}
    >
      {actions.map((a) => {
        const color = a.destructive ? theme.colors.danger : theme.colors.text;
        return (
          <Pressable
            key={a.key}
            accessibilityRole="button"
            accessibilityLabel={a.disabled ? `${a.label}, coming soon` : a.label}
            accessibilityState={{ disabled: a.disabled }}
            disabled={a.disabled}
            onPress={a.onPress}
            style={({ pressed }) => [styles.button, { opacity: a.disabled ? 0.35 : 1, backgroundColor: pressed ? theme.colors.pressed : 'transparent' }]}
          >
            <Icon name={a.icon} size={21} color={color} />
            <Text variant="micro" color={color}>
              {a.label}
            </Text>
          </Pressable>
        );
      })}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 16,
    right: 16,
    height: 72,
    borderRadius: 36,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  button: { flex: 1, height: 60, borderRadius: 26, alignItems: 'center', justifyContent: 'center', gap: 5 },
});
