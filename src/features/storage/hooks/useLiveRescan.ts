import { useEffect } from 'react';

import { primaryRoot } from '@/features/access/utils/volumes';

import { applyMediaChanges } from '../services/liveIndex';
import { subscribeMediaChanges } from '../services/mediaChanges';
import { rescanForLiveChange } from '../services/rescan';

/**
 * Keeps Home, Recent and search current while Pandora is open: when another app adds, removes
 * or changes files, the changed files go straight into the index (Recent updates in about a
 * second) and storage is walked again in the background for the totals. Mounted once at the app
 * root.
 *
 * @param enabled - Only listens when true (i.e. onboarded with All files access).
 */
export function useLiveRescan(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return;
    return subscribeMediaChanges(() => {
      const root = primaryRoot();
      void applyMediaChanges(root);
      rescanForLiveChange(root);
    });
  }, [enabled]);
}
