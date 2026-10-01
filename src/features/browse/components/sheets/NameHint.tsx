import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { FORBIDDEN_CHARS, type NameCheck } from '../../utils/validateName';

/** Props for `NameHint`. */
export interface NameHintProps {
  check: NameCheck;
  /** Current name length, for the "12/255" counter. */
  length: number;
}

/** Live validation line under the name field, plus the list of forbidden characters. */
export function NameHint({ check, length }: NameHintProps) {
  const theme = useTheme();
  const color = { ok: theme.colors.success, bad: theme.colors.danger, muted: theme.colors.textTertiary }[check.tone];
  const icon = check.tone === 'ok' ? 'check' : check.tone === 'bad' ? 'warn' : 'info';
  return (
    <>
      <View accessibilityLiveRegion="polite" style={styles.row}>
        <Icon name={icon} size={14} color={color} strokeWidth={2.2} />
        <Text variant="subhead" color={color} style={styles.message}>
          {check.message}
        </Text>
        <Text variant="mono" tone="tertiary">
          {length}/255
        </Text>
      </View>
      <Text variant="caption" tone="tertiary" style={styles.forbidden}>
        Not allowed:{' '}
        <Text variant="mono" tone="secondary" style={styles.chars}>
          {FORBIDDEN_CHARS}
        </Text>
      </Text>
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 4, minHeight: 18 },
  message: { flex: 1 },
  forbidden: { paddingHorizontal: 4 },
  chars: { letterSpacing: 2 },
});
