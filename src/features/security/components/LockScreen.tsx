import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton } from '@/components/ui/BackButton';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { useLockScreen, type LockScreenConfig } from '../hooks/useLockScreen';
import { Keypad } from './Keypad';
import { PasscodeDots } from './PasscodeDots';

/** Props for `LockScreen`. */
export interface LockScreenProps extends LockScreenConfig {
  title: string;
  /** Status under the title while nothing went wrong ("Locked"). */
  status: string;
  /** Small print at the bottom. */
  footnote: string;
  /** Shows a back chevron (the vault; the app lock has nowhere to go back to). */
  onBack?: () => void;
  /** Shows "Forgot passcode?" under the keypad (reset with the recovery phrase). */
  onForgot?: () => void;
}

/** Fingerprint / passcode lock (Vault artboard), shared by the vault and the app lock. */
export function LockScreen({ title, status, footnote, onBack, onForgot, ...config }: LockScreenProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const lock = useLockScreen(config);
  const pin = lock.mode === 'pin';

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.ground, paddingTop: insets.top + 16, paddingBottom: insets.bottom + 20 }]}>
      <View style={styles.bar}>{onBack && <BackButton onPress={onBack} />}</View>
      <View style={[styles.head, { marginTop: pin ? 4 : 56 }]}>
        <View style={[styles.well, { borderColor: theme.colors.border, backgroundColor: theme.colors.surface }]}>
          <Icon name="lock" size={26} color={theme.colors.text} />
        </View>
        <Text variant="largeTitle" accessibilityRole="header">
          {title}
        </Text>
        <Text variant="callout" accessibilityLiveRegion="polite" color={lock.message ? theme.colors.danger : theme.colors.textSecondary} style={styles.center}>
          {lock.message ?? (pin ? 'Enter your 6-digit passcode' : status)}
        </Text>
      </View>

      {pin ? (
        <View style={styles.pin}>
          <PasscodeDots filled={lock.code.length} error={lock.error && lock.code.length === 0} />
          <Keypad onDigit={lock.press} onDelete={lock.del} disabled={lock.busy || lock.blocked} />
          <View style={styles.links}>
            {lock.useFingerprint && (
              <Pressable accessibilityRole="button" onPress={lock.useFingerprint} hitSlop={8}>
                <Text variant="label" color={theme.colors.accent}>
                  Use fingerprint
                </Text>
              </Pressable>
            )}
            {onForgot && (
              <Pressable accessibilityRole="button" onPress={onForgot} hitSlop={8}>
                <Text variant="label" tone="secondary">
                  Forgot passcode?
                </Text>
              </Pressable>
            )}
          </View>
        </View>
      ) : (
        <View style={styles.fp}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Unlock with fingerprint"
            onPress={lock.useFingerprint}
            style={({ pressed }) => [styles.fpButton, { borderColor: theme.colors.border, backgroundColor: pressed ? theme.colors.surfaceRaised : theme.colors.surface }]}
          >
            <Icon name="fingerprint" size={40} color={theme.colors.accent} strokeWidth={1.6} />
          </Pressable>
          <Text variant="callout" tone="secondary">
            Touch the sensor
          </Text>
          <Pressable accessibilityRole="button" onPress={lock.usePin} hitSlop={8} style={styles.usePin}>
            <Text variant="label">Use passcode</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.foot}>
        <Icon name="shield" size={13} color={theme.colors.textTertiary} />
        <Text variant="caption" tone="tertiary">
          {footnote}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 20 },
  bar: { height: 48, justifyContent: 'center', marginLeft: -12 },
  head: { alignItems: 'center', gap: 10 },
  well: { width: 64, height: 64, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  center: { textAlign: 'center' },
  pin: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 28 },
  fp: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 },
  fpButton: { width: 96, height: 96, borderRadius: 48, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  usePin: { marginTop: 18 },
  links: { flexDirection: 'row', gap: 28 },
  foot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
});
