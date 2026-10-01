import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';

import { Icon } from './Icon';
import { Text } from './Text';

/** Lifecycle of a long-running action. */
export type Phase = 'idle' | 'working' | 'done';

/** Props for `PhaseButton`. */
export interface PhaseButtonProps {
  phase: Phase;
  /** Labels per phase, e.g. ["Rename", "Renaming…", "Renamed"]. */
  labels: [idle: string, working: string, done: string];
  disabled?: boolean;
  onPress: () => void;
  /** Danger fill in the idle phase (destructive actions). */
  destructive?: boolean;
  /** 0–1 progress drawn as a fill while working; omit for an indeterminate label only. */
  progress?: number;
}

/**
 * Primary sheet button that shows an action's progress (Rename / Batch rename artboards):
 * idle (ink fill), working (raised, optional progress fill), done (success green with a check).
 */
export function PhaseButton({ phase, labels, disabled, onPress, destructive, progress }: PhaseButtonProps) {
  const theme = useTheme();
  const idle = phase === 'idle';
  const bg = phase === 'done' ? theme.colors.success : phase === 'working' ? theme.colors.surfaceRaised : destructive ? theme.colors.danger : theme.colors.primary;
  const fg = phase === 'working' ? theme.colors.text : theme.colors.onPrimary;
  const label = labels[idle ? 0 : phase === 'working' ? 1 : 2];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled || !idle, busy: phase === 'working' }}
      disabled={disabled || !idle}
      onPress={onPress}
      style={({ pressed }) => [styles.button, { backgroundColor: bg, opacity: disabled && idle ? 0.4 : pressed ? 0.85 : 1 }]}
    >
      {phase === 'working' && progress !== undefined && (
        <View style={[styles.fill, { width: `${Math.round(progress * 100)}%`, backgroundColor: `${theme.colors.accent}52` }]} />
      )}
      {phase === 'done' && <Icon name="check" size={18} color={fg} strokeWidth={2.4} />}
      <Text variant="body" color={fg} style={{ fontFamily: theme.type.label.fontFamily }}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { height: 54, borderRadius: 27, overflow: 'hidden', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  fill: { position: 'absolute', left: 0, top: 0, bottom: 0 },
});
