import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { formatBytes } from '@/lib/format';
import { useTheme } from '@/theme';

import { cleanLabel } from '../utils/cleanPlan';

/** Props for `CleanButton`. */
export interface CleanButtonProps {
  /** Bytes it would free. */
  bytes: number;
  /** Bytes the last clean moved; set right after cleaning. */
  freed: number | null;
  busy: boolean;
  onPress: () => void;
}

/** "Clean 2.4 GB" → "Done · 2.4 GB in Trash" (Clean artboard). */
export function CleanButton({ bytes, freed, busy, onPress }: CleanButtonProps) {
  const theme = useTheme();
  const done = freed !== null;
  const empty = !done && bytes === 0;
  const bg = done ? theme.colors.successSoft : empty ? theme.colors.surfaceRaised : theme.colors.primary;
  const fg = done ? theme.colors.success : empty ? theme.colors.textTertiary : theme.colors.onPrimary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLiveRegion="polite"
      accessibilityState={{ disabled: empty || busy, busy }}
      disabled={empty || busy}
      onPress={onPress}
      style={({ pressed }) => [styles.button, { backgroundColor: bg, opacity: pressed ? 0.85 : 1 }]}
    >
      {busy && <ActivityIndicator size="small" color={fg} />}
      {done && <Icon name="check" size={18} color={fg} strokeWidth={2.6} />}
      <Text variant="body" color={fg} style={{ fontSize: 16, fontFamily: theme.type.label.fontFamily }}>
        {busy ? 'Moving to Trash…' : done ? `Done · ${formatBytes(freed)} in Trash` : cleanLabel(bytes)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { height: 54, borderRadius: 27, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
});
