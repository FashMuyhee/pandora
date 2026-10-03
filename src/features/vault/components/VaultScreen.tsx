import { useVaultStatus } from '../hooks/useVaultStatus';
import { VaultBrowser } from './VaultBrowser';
import { VaultLock } from './VaultLock';
import { VaultRestore } from './VaultRestore';
import { VaultSetup } from './VaultSetup';

/** Picks the vault's page from its state: setup, restore after a reinstall, lock, or the files. */
export function VaultScreen() {
  const status = useVaultStatus();
  if (!status.exists) return <VaultSetup biometricAvailable={status.biometricAvailable} />;
  if (!status.ready) return <VaultRestore reason="missing" />;
  if (status.unlocked) return <VaultBrowser />;
  return <VaultLock biometric={status.biometricEnabled && status.biometricAvailable} />;
}
