import { useMemo, useSyncExternalStore } from 'react';

import { subscribeTags, tagData } from '../services/tagStore';
import type { Tag } from '../types';

/** A tag with how many items carry it. */
export interface TagSummary extends Tag {
  count: number;
}

/**
 * Tags that are on at least one item, with counts (Home's Tags row).
 *
 * @returns Used tags in their saved order.
 */
export function useTagSummaries(): TagSummary[] {
  const data = useSyncExternalStore(subscribeTags, tagData);
  return useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of data.items) for (const id of item.tags) counts.set(id, (counts.get(id) ?? 0) + 1);
    return data.tags.filter((t) => counts.has(t.id)).map((t) => ({ ...t, count: counts.get(t.id)! }));
  }, [data]);
}
