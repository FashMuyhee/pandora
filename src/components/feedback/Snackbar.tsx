import { Pressable, StyleSheet } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/Icon';
import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { CountdownRing } from './CountdownRing';
import type { ActiveSnackbar } from './useSnackbar';

/** Props for `Snackbar`. */
export interface SnackbarProps {
  /** What to show; nothing renders while null. */
  snackbar: ActiveSnackbar | null;
  /** Runs the snackbar's action. */
  onAction: () => void;
}

/**
 * Floating 60 px pill with a message and an action (UndoSnackbar artboard): a draining
 * countdown ring for Undo, or a green check for confirmations with Redo.
 */
export function Snackbar({ snackbar, onAction }: SnackbarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  if (!snackbar) return null;
  return (
    <Animated.View
      key={snackbar.key}
      entering={theme.reduceMotion ? undefined : FadeInDown.duration(220)}
      exiting={theme.reduceMotion ? undefined : FadeOutDown.duration(180)}
      accessibilityLiveRegion="polite"
      style={[
        styles.bar,
        {
          bottom: insets.bottom + theme.size.dockBottom + theme.size.dockHeight + 12,
          backgroundColor: theme.colors.sheet,
          borderColor: theme.colors.dock.border,
          boxShadow: theme.scheme === 'amoled' ? undefined : theme.isDark ? '0 16px 40px rgba(0,0,0,0.6)' : '0 10px 28px rgba(10,10,12,0.12)',
        },
      ]}
    >
      {snackbar.countdown ? (
        <CountdownRing seconds={snackbar.seconds} />
      ) : (
        <IconWell icon="check" size={36} radius={18} iconSize={16} strokeWidth={2.4} background={theme.colors.successSoft} color={theme.colors.success} />
      )}
      <Text variant="body" numberOfLines={2} style={styles.message}>
        {snackbar.message}
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={onAction}
        style={({ pressed }) => [styles.action, { backgroundColor: theme.colors.accentSoft, opacity: pressed ? 0.8 : 1 }]}
      >
        {snackbar.actionIcon && <Icon name={snackbar.actionIcon} size={16} color={theme.colors.accent} strokeWidth={2} />}
        <Text variant="body" color={theme.colors.accent} style={{ fontFamily: theme.type.label.fontFamily }}>
          {snackbar.actionLabel}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 20,
    right: 20,
    minHeight: 60,
    paddingLeft: 12,
    paddingRight: 8,
    paddingVertical: 8,
    borderRadius: 30,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  message: { flex: 1, fontSize: 14 },
  action: { height: 44, paddingHorizontal: 16, borderRadius: 22, flexDirection: 'row', alignItems: 'center', gap: 6 },
});
