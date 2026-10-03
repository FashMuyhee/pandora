import { useEffect, useState } from 'react';

import { vaultIdleDeadline, VAULT_IDLE_MS } from '../services/vaultSession';

/**
 * Time left before the vault's idle lock (the lock itself runs from `useVaultBrowser`).
 *
 * @returns `secondsLeft` and `fraction` (1 → 0) for the "Auto-lock in" chip.
 */
export function useIdleCountdown() {
  const [left, setLeft] = useState(VAULT_IDLE_MS);

  useEffect(() => {
    const t = setInterval(() => {
      const deadline = vaultIdleDeadline();
      setLeft(deadline ? Math.max(0, deadline - Date.now()) : VAULT_IDLE_MS);
    }, 1000);
    return () => clearInterval(t);
  }, []);

  return { secondsLeft: Math.ceil(left / 1000), fraction: left / VAULT_IDLE_MS };
}
