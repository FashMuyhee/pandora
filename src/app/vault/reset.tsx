import { VaultRestore } from '@/features/vault/components/VaultRestore';

/** Forgot passcode: unlock with the recovery phrase and choose a new passcode. */
export default function VaultResetRoute() {
  return <VaultRestore reason="forgot" />;
}
