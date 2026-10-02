import type { IncomingItem } from 'pandora-core';
import { useCallback, useState } from 'react';

import type { Phase } from '@/components/ui/PhaseButton';
import { primaryRoot } from '@/features/access/utils/volumes';
import { notifyFileChanges } from '@/features/storage/services/fileChanges';
import { rememberDestination } from '@/features/transfer/services/recentDestinations';
import type { Clipboard } from '@/features/transfer/types';
import { joinPath } from '@/lib/files';
import { keys, readPersisted } from '@/lib/store';

import { clearShared, importShared, sharedItems } from '../services/inbox';

/** Where shares go until the user picks a folder: the last one used, else Download. */
function defaultFolder(): string {
  return readPersisted<string[]>(keys.recentDestinations, [])[0] ?? joinPath(primaryRoot(), 'Download');
}

/**
 * The Save screen for files another app shared with Pandora: the items, the destination folder
 * (changed through the folder picker), and copying them there.
 *
 * @returns `items`, `folder` / `pickDraft` (for the folder picker) / `choose(folder)`, `save()`, `phase`,
 *   `saved` (paths written), `failed` (count) and `close()`.
 */
export function useReceive() {
  const [items] = useState<IncomingItem[]>(sharedItems);
  const [folder, setFolder] = useState(defaultFolder);
  const [phase, setPhase] = useState<Phase>('idle');
  const [saved, setSaved] = useState<string[]>([]);
  const [failed, setFailed] = useState(0);

  // The folder picker opens on the current folder; copy mode keeps every folder pickable.
  const pickDraft: Clipboard = {
    mode: 'copy',
    fromFolder: folder,
    items: items.map((i) => ({
      path: i.uri,
      entry: { name: i.name, kind: 'file', size: Math.max(i.size, 0), modifiedMs: 0, hidden: false, isSymlink: false, childCount: -1 },
    })),
  };

  const save = useCallback(async () => {
    if (phase !== 'idle' || items.length === 0) return;
    setPhase('working');
    const paths = await importShared(items, folder).catch(() => [] as string[]);
    const ok = paths.filter(Boolean);
    setSaved(ok);
    setFailed(items.length - ok.length);
    setPhase(ok.length > 0 ? 'done' : 'idle');
    if (ok.length > 0) {
      rememberDestination(folder);
      notifyFileChanges({ added: ok });
    }
  }, [phase, items, folder]);

  return {
    items,
    folder,
    pickDraft,
    choose: (next: string) => {
      setFolder(next);
      setPhase('idle');
    },
    save: () => void save(),
    phase,
    saved,
    failed,
    close: clearShared,
  };
}
