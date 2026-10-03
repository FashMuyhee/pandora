import { useLocalSearchParams } from 'expo-router';

import { RecoveryPhrase } from '@/features/vault/components/RecoveryPhrase';
import { VaultLock } from '@/features/vault/components/VaultLock';
import { useVaultStatus } from '@/features/vault/hooks/useVaultStatus';

/** The recovery phrase: step 2 of setup (`?setup=1`), or shown again from Settings once unlocked. */
export default function RecoveryRoute() {
  const { setup } = useLocalSearchParams<{ setup?: string }>();
  const status = useVaultStatus();
  if (!setup && !status.unlocked) return <VaultLock biometric={status.biometricEnabled && status.biometricAvailable} />;
  return <RecoveryPhrase setup={!!setup} unlocked={status.unlocked} />;
}
