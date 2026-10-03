import { getVault } from 'pandora-core';
import { useState } from 'react';

import { usePasscodeEntry } from '@/features/security/hooks/usePasscodeEntry';
import { PASSCODE_LENGTH } from '@/features/security/constants';
import { openRecoveryPhrase } from '@/lib/navigation';

import { refreshVault, stashSetupPhrase } from '../services/vaultSession';

/**
 * Creating the vault (VaultSetup artboard): a 6-digit passcode and the fingerprint switch, then
 * on to the recovery phrase.
 *
 * @param biometricAvailable - The phone has an enrolled strong fingerprint / face sensor.
 * @returns Entry state, the switch, and `create()`.
 */
export function useVaultSetup(biometricAvailable: boolean) {
  const entry = usePasscodeEntry();
  const [biometric, setBiometric] = useState(biometricAvailable);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const full = entry.code.length === PASSCODE_LENGTH;

  const create = async () => {
    if (!full || busy) return;
    setBusy(true);
    setFailed(false);
    try {
      const words = await getVault().create(entry.code, biometric && biometricAvailable);
      stashSetupPhrase(words);
      refreshVault();
      openRecoveryPhrase(true);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  const left = PASSCODE_LENGTH - entry.code.length;
  return {
    ...entry,
    full,
    biometric,
    toggleBiometric: () => setBiometric((b) => !b),
    busy,
    hint: failed
      ? "Couldn't create the vault. Check storage access and try again."
      : full
        ? 'Passcode set. You can change it later in Settings.'
        : 'Choose a 6-digit passcode. It unlocks the vault when fingerprint is unavailable.',
    cta: busy ? 'Creating…' : full ? 'Continue' : `${left} more ${left === 1 ? 'digit' : 'digits'}`,
    create,
  };
}
