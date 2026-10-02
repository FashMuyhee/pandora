import { useEffect } from 'react';
import { AppState } from 'react-native';

import { useStorageAccess } from '@/features/access/hooks/useStorageAccess';
import { primaryRoot } from '@/features/access/utils/volumes';

import { rescanIfStale } from '../services/rescan';

/**
 * Rescans storage in the background when the app returns to the foreground and files changed
 * while it was away (another app, a download, a computer over USB). Home's totals and the search
 * index both come from that walk. Needs All files access; does nothing without it.
 */
export function useRescanOnResume(): void {
  const { allFiles } = useStorageAccess();
  useEffect(() => {
    if (!allFiles) return;
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') rescanIfStale(primaryRoot())?.catch(() => undefined);
    });
    return () => sub.remove();
  }, [allFiles]);
}
