import { useEffect } from 'react';

import { goBack } from '@/lib/navigation';

import { useVaultStatus } from './useVaultStatus';

/**
 * Leaves the calling screen once the vault is locked. For screens that show a decrypted vault
 * file: locking deletes the copy, but a picture already on screen would otherwise stay visible
 * when the user comes back to the app.
 *
 * @param enabled - Only for screens showing vault content (e.g. `isVaultCopy(path)`).
 */
export function useCloseWhenVaultLocks(enabled: boolean) {
  const unlocked = useVaultStatus().unlocked;
  useEffect(() => {
    if (enabled && !unlocked) goBack();
  }, [enabled, unlocked]);
}
