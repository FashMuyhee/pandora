import { useEffect } from 'react';

import { primaryRoot } from '@/features/access/utils/volumes';

import { rescanOnLaunch } from '../services/rescan';

/**
 * Forces one background walk of internal storage the first time the app launches (with All files
 * access), so newly added files appear almost immediately instead of waiting for the staleness
 * timer. Mounted once at the app root; does nothing without access.
 *
 * @param enabled - Only scans when true (i.e. onboarded with All files access).
 */
export function useScanOnLaunch(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return;
    rescanOnLaunch(primaryRoot())?.catch(() => undefined);
  }, [enabled]);
}
