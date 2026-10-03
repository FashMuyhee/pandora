import { getVault } from 'pandora-core';

import { LockScreen } from '@/features/security/components/LockScreen';
import { goBack, openVaultReset } from '@/lib/navigation';

import { VAULT_FOOTNOTE } from '../constants';
import { refreshVault } from '../services/vaultSession';

/** The vault's lock screen (Vault artboard); `biometric`: fingerprint unlock is on and usable. */
export function VaultLock({ biometric }: { biometric: boolean }) {
  const vault = getVault();
  return (
    <LockScreen
      title="Vault"
      status="Private files · locked"
      footnote={VAULT_FOOTNOTE}
      onBack={goBack}
      onForgot={openVaultReset}
      biometric={biometric}
      tryBiometric={() => vault.unlockWithBiometric('Unlock vault')}
      tryPasscode={(code) => vault.unlockWithPasscode(code)}
      readStatus={() => vault.status()}
      onUnlocked={refreshVault}
    />
  );
}
