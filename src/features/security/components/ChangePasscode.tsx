import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { VaultPage } from '@/features/vault/components/VaultPage';
import { useTheme } from '@/theme';

import { useChangePasscode } from '../hooks/useChangePasscode';
import { Keypad } from './Keypad';
import { PasscodeDots } from './PasscodeDots';

/** Changing the vault passcode (also the app lock's): current, new, confirm. */
export function ChangePasscode() {
  const theme = useTheme();
  const c = useChangePasscode();
  return (
    <VaultPage title="Change passcode">
      <Text variant="callout" accessibilityLiveRegion="polite" color={c.error ? theme.colors.danger : theme.colors.textSecondary}>
        {c.prompt}
      </Text>
      <View style={styles.entry}>
        <PasscodeDots filled={c.code.length} />
        <Keypad onDigit={c.press} onDelete={c.del} disabled={c.busy} />
      </View>
    </VaultPage>
  );
}

const styles = StyleSheet.create({
  entry: { gap: 28, paddingTop: 24 },
});
