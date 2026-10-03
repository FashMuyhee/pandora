import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Group } from '@/components/ui/Group';
import { SwitchRow } from '@/components/ui/SwitchRow';
import { Keypad } from '@/features/security/components/Keypad';
import { PasscodeDots } from '@/features/security/components/PasscodeDots';

import { useVaultSetup } from '../hooks/useVaultSetup';
import { VaultFacts } from './VaultFacts';
import { VaultPage } from './VaultPage';

/** Creating the vault (VaultSetup artboard): passcode, fingerprint, then the recovery phrase. */
export function VaultSetup({ biometricAvailable }: { biometricAvailable: boolean }) {
  const setup = useVaultSetup(biometricAvailable);
  return (
    <VaultPage
      eyebrow="Step 1 of 2"
      title="Create your vault"
      intro={setup.hint}
      footer={<Button label={setup.cta} disabled={!setup.full || setup.busy} onPress={setup.create} />}
    >
      <View style={styles.entry}>
        <PasscodeDots filled={setup.code.length} />
        <Keypad onDigit={setup.press} onDelete={setup.del} onClear={setup.code ? setup.clear : undefined} disabled={setup.busy} />
      </View>
      {biometricAvailable && (
        <Group>
          <SwitchRow title="Unlock with fingerprint" subtitle="The passcode always works too" value={setup.biometric} onChange={setup.toggleBiometric} last />
        </Group>
      )}
      <VaultFacts />
    </VaultPage>
  );
}

const styles = StyleSheet.create({
  entry: { gap: 24, paddingVertical: 12 },
});
