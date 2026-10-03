import { getVault } from 'pandora-core';
import { useState } from 'react';

import { useVaultStatus } from '@/features/vault/hooks/useVaultStatus';
import { applySecureWindow, refreshVault } from '@/features/vault/services/vaultSession';
import { openVault } from '@/lib/navigation';

import type { SecuritySettings } from '../constants';
import { readSecurity, updateSecurity } from '../services/securitySettings';

/**
 * Security & vault settings (Security artboard): app lock, fingerprint, lock delay, screenshot
 * blocking, and the vault rows. Switches that need the vault send the user there first.
 *
 * @returns Settings, vault status, setters and a toast message.
 */
export function useSecuritySettingsPage() {
  const vault = useVaultStatus();
  const [settings, setSettings] = useState(readSecurity);
  const [note, setNote] = useState<string | null>(null);
  const hasVault = vault.exists && vault.ready;

  const save = (patch: Partial<SecuritySettings>) => setSettings(updateSecurity(patch));

  const setAppLock = (on: boolean) => {
    if (on && !hasVault) {
      setNote('App lock uses the vault passcode. Create the vault first.');
      openVault();
      return;
    }
    save({ appLock: on });
  };

  const setFingerprint = async (on: boolean) => {
    if (!hasVault || (on && !vault.unlocked)) {
      setNote('Unlock the vault, then turn fingerprint on.');
      openVault();
      return;
    }
    await getVault()
      .setBiometric(on)
      .catch(() => false);
    refreshVault();
  };

  const setBlockScreenshots = (on: boolean) => {
    save({ blockScreenshots: on });
    applySecureWindow();
  };

  return {
    settings,
    vault,
    hasVault,
    note,
    setAppLock,
    setFingerprint,
    setLockAfter: (i: number) => save({ lockAfter: i }),
    setBlockScreenshots,
  };
}
