import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';

import { PASSCODE_LENGTH } from '../constants';

/** Props for `PasscodeDots`. */
export interface PasscodeDotsProps {
  /** Digits typed so far. */
  filled: number;
  length?: number;
  /** Draws the dots in the error colour (wrong passcode). */
  error?: boolean;
}

/** Row of passcode dots: filled for each typed digit. */
export function PasscodeDots({ filled, length = PASSCODE_LENGTH, error }: PasscodeDotsProps) {
  const theme = useTheme();
  const on = error ? theme.colors.danger : theme.colors.accent;
  return (
    <View accessibilityRole="image" accessibilityLabel={`${filled} of ${length} digits entered`} style={styles.row}>
      {Array.from({ length }, (_, i) => {
        const full = i < filled;
        return (
          <View
            key={i}
            style={[styles.dot, { borderColor: full ? on : theme.colors.textTertiary, backgroundColor: full ? on : 'transparent', transform: [{ scale: full ? 1.1 : 1 }] }]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 16, justifyContent: 'center' },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 1.5 },
});
