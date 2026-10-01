import { Pressable, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';

import { Icon } from '@/components/ui/Icon';
import { useSpringRotation } from '@/lib/motion';
import { useTheme } from '@/theme';

import type { NewKind } from '../types';
import { CreateMenu } from './CreateMenu';

const FAB = 64;

/** Props for `CreateFab`. */
export interface CreateFabProps {
  open: boolean;
  onToggle: () => void;
  onPick: (kind: NewKind) => void;
  /** Distance from the bottom of the screen in px. */
  bottom: number;
}

/** Accent "+" button that opens the Create menu; the plus turns into an × while open. */
export function CreateFab({ open, onToggle, onPick, bottom }: CreateFabProps) {
  const theme = useTheme();
  const rotate = useSpringRotation(open ? 45 : 0, theme.springs.snappy, theme.reduceMotion);
  return (
    <>
      {open && <Pressable accessibilityLabel="Close menu" onPress={onToggle} style={StyleSheet.absoluteFill} />}
      {open && <CreateMenu bottom={bottom + 76} onPick={onPick} />}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={open ? 'Close menu' : 'New'}
        accessibilityState={{ expanded: open }}
        onPress={onToggle}
        style={({ pressed }) => [
          styles.fab,
          {
            bottom,
            backgroundColor: theme.colors.accent,
            transform: [{ scale: pressed ? 0.96 : 1 }],
            boxShadow: theme.scheme === 'amoled' ? undefined : `0 16px 36px ${theme.colors.accent}59`,
          },
        ]}
      >
        <Animated.View style={rotate}>
          <Icon name="plus" size={26} color={theme.colors.onPrimary} strokeWidth={2.2} />
        </Animated.View>
      </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
  fab: { position: 'absolute', right: 20, width: FAB, height: FAB, borderRadius: FAB / 2, alignItems: 'center', justifyContent: 'center' },
});
