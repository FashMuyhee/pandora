import { getVault, type VaultItem } from 'pandora-core';
import { useCallback, useEffect, useState } from 'react';

/**
 * The vault's contents, newest first.
 *
 * @returns `items` (null while loading) and `reload()`.
 */
export function useVaultItems() {
  const [items, setItems] = useState<VaultItem[] | null>(null);

  const reload = useCallback(async () => {
    try {
      setItems(await getVault().list());
    } catch {
      setItems([]);
    }
  }, []);

  useEffect(() => {
    getVault()
      .list()
      .then(setItems, () => setItems([]));
  }, []);

  return { items, reload };
}
