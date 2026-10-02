import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';

import { Icon } from './Icon';
import { Text } from './Text';

/** ok: allowed · warn: allowed with a caveat · bad: blocked · muted: nothing to check yet. */
export type ValidationTone = 'ok' | 'warn' | 'bad' | 'muted';

/** Props for `ValidationHint`. */
export interface ValidationHintProps {
  tone: ValidationTone;
  message: string;
  /** Extra content on the right (e.g. a character counter). */
  trailing?: ReactNode;
}

/** Icon + message line under a form field, coloured by tone and announced politely. */
export function ValidationHint({ tone, message, trailing }: ValidationHintProps) {
  const theme = useTheme();
  const color = { ok: theme.colors.success, warn: theme.colors.warning, bad: theme.colors.danger, muted: theme.colors.textTertiary }[tone];
  const icon = tone === 'ok' ? 'check' : tone === 'bad' || tone === 'warn' ? 'warn' : 'info';
  return (
    <View accessibilityLiveRegion="polite" style={styles.row}>
      <Icon name={icon} size={14} color={color} strokeWidth={2.2} />
      <Text variant="subhead" color={color} style={styles.message}>
        {message}
      </Text>
      {trailing}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 4, minHeight: 18 },
  message: { flex: 1 },
});
