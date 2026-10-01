import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { keys, usePersisted } from '@/lib/store';

import { DEFAULT_RETENTION_DAYS, RETENTION_CYCLE } from '../constants';
import { listAll, purgeExpired } from '../services/trashService';
import type { TrashItem } from '../types';

/**
 * Trash contents across all volumes. Each time the screen gains focus, items past the
 * auto-delete period are purged and the list is reloaded.
 *
 * @returns `items` (null while loading), `refresh()`, `retentionDays` (0 = never) and
 *   `cycleRetention()` (30 → 60 → never → 14 days).
 */
export function useTrash() {
  const [items, setItems] = useState<TrashItem[] | null>(null);
  const [retentionDays, setRetention] = usePersisted<number>(keys.trashRetention, DEFAULT_RETENTION_DAYS);

  const refresh = useCallback(async () => {
    setItems(await listAll());
  }, []);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      purgeExpired(retentionDays)
        .catch(() => 0)
        .then(listAll)
        .then((list) => alive && setItems(list));
      return () => {
        alive = false;
      };
    }, [retentionDays]),
  );

  const cycleRetention = () => {
    const i = RETENTION_CYCLE.indexOf(retentionDays as (typeof RETENTION_CYCLE)[number]);
    setRetention(RETENTION_CYCLE[(i + 1) % RETENTION_CYCLE.length]!);
  };

  return { items, refresh, retentionDays, cycleRetention };
}
