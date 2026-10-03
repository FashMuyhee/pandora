import { StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { Keypad } from '@/features/security/components/Keypad';
import { PasscodeDots } from '@/features/security/components/PasscodeDots';
import { goBack } from '@/lib/navigation';
import { useTheme } from '@/theme';

import { PHRASE_LENGTH } from '../constants';
import { useVaultRestore, type RestoreReason } from '../hooks/useVaultRestore';
import { VaultPage } from './VaultPage';

const INTRO: Record<RestoreReason, { title: string; intro: string }> = {
  missing: {
    title: 'Restore your vault',
    intro: 'Pandora found a vault on this phone, but not its keys (Pandora was reinstalled or its data cleared). Enter your 24-word recovery phrase.',
  },
  forgot: {
    title: 'Forgot passcode',
    intro: 'Enter your 24-word recovery phrase to open the vault, then choose a new passcode. Fingerprint unlock is turned off until you set it up again.',
  },
};

/** Opening the vault with the 24-word phrase (after a reinstall, or a forgotten passcode), then a new passcode. */
export function VaultRestore({ reason }: { reason: RestoreReason }) {
  const theme = useTheme();
  const r = useVaultRestore(reason);

  if (r.step === 'passcode') {
    return (
      <VaultPage
        eyebrow="Step 2 of 2"
        title="New passcode"
        intro="Choose a 6-digit passcode for this phone. Fingerprint can be turned on later in Settings."
        onBack={r.back}
        footer={<Button label={r.busy ? 'Opening…' : 'Open vault'} disabled={!r.canRestore} onPress={r.restore} />}
      >
        <View style={styles.entry}>
          <PasscodeDots filled={r.entry.code.length} />
          <Keypad onDigit={r.entry.press} onDelete={r.entry.del} onClear={r.entry.code ? r.entry.clear : undefined} disabled={r.busy} />
        </View>
      </VaultPage>
    );
  }

  return (
    <VaultPage
      eyebrow="Step 1 of 2"
      title={INTRO[reason].title}
      intro={INTRO[reason].intro}
      onBack={goBack}
      footer={<Button label="Continue" disabled={!r.canNext} onPress={r.next} />}
    >
      <TextInput
        value={r.text}
        onChangeText={r.setText}
        multiline
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        autoComplete="off"
        importantForAutofill="no"
        keyboardType="visible-password"
        placeholder="orbit velvet harbor …"
        placeholderTextColor={theme.colors.textTertiary}
        accessibilityLabel="Recovery phrase"
        style={[
          styles.input,
          theme.type.body,
          { color: theme.colors.text, backgroundColor: theme.colors.control, borderColor: r.error ? theme.colors.danger : theme.colors.border },
        ]}
      />
      <Text variant="caption" accessibilityLiveRegion="polite" color={r.error ? theme.colors.danger : theme.colors.textTertiary}>
        {r.error ?? `${r.count} of ${PHRASE_LENGTH} words`}
      </Text>
    </VaultPage>
  );
}

const styles = StyleSheet.create({
  entry: { gap: 24, paddingVertical: 12 },
  input: { minHeight: 180, borderRadius: 18, borderWidth: 1, padding: 16, textAlignVertical: 'top' },
});
