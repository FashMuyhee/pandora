import { useEffect } from 'react';

import { setSecureScreen } from '../services/vaultSession';

/**
 * Blocks screenshots (and hides Pandora's preview in Recents) while the calling screen is
 * mounted: vault contents, recovery words, a decrypted vault file.
 *
 * @param enabled - Turn off for screens that only sometimes show private content (default true).
 */
export function useSecureScreen(enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    setSecureScreen(true);
    return () => setSecureScreen(false);
  }, [enabled]);
}
