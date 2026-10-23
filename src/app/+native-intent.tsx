import { launchRouteForIntent } from '@/features/inbox/services/inbox';
import { isSystemFile, rewriteSystemPath } from '@/features/inbox/utils/systemPath';

/**
 * Expo Router hook for links from the system. A file another app opens in Pandora launches
 * straight into its viewer; while Pandora is already running the inbox opens it instead (null
 * keeps the router from jumping to Home first). `pandora://` links map to their screens.
 */
export function redirectSystemPath({ path, initial }: { path: string; initial: boolean }): string | null {
  try {
    if (isSystemFile(path)) return initial ? (launchRouteForIntent() ?? '/') : null;
    return rewriteSystemPath(path);
  } catch {
    return '/';
  }
}
