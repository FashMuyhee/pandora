import { getPandoraCore } from 'pandora-core';
import { useEffect, useState } from 'react';

import { primaryRoot } from '@/features/access/utils/volumes';

import type { UsageBlock } from '../types';
import { toBlocks } from '../utils/usage';

/** Folders on the inner ring whose contents form the outer ring (the biggest ones). */
const RING_FOLDERS = 12;

/**
 * The outer ring of the sunburst: what's inside each of the level's biggest folders. Loaded
 * from the name index only while the sunburst shows.
 *
 * @param blocks - The level's blocks (inner ring), or null while loading.
 * @param enabled - The sunburst is the current view.
 * @returns Children by folder path (empty until loaded).
 */
export function useSunburstRings(blocks: UsageBlock[] | null, enabled: boolean): Map<string, UsageBlock[]> {
  const [rings, setRings] = useState<Map<string, UsageBlock[]>>(() => new Map());

  useEffect(() => {
    if (!enabled || !blocks) return;
    let alive = true;
    const folders = blocks.filter((b) => b.canOpen && b.path).slice(0, RING_FOLDERS);
    const root = primaryRoot();
    void Promise.all(
      folders.map(async (f) => {
        const usage = await getPandoraCore()
          .folderUsage(f.path)
          .catch(() => null);
        return [f.path, usage ? toBlocks(usage, f.path, root) : []] as const;
      }),
    ).then((pairs) => alive && setRings(new Map(pairs)));
    return () => {
      alive = false;
    };
  }, [blocks, enabled]);

  return rings;
}
