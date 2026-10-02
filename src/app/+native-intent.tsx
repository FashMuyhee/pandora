import { rewriteSystemPath } from '@/features/inbox/utils/systemPath';

/**
 * Expo Router hook for links from the system: files other apps open in Pandora are handled by
 * the inbox (never routed), and `pandora://` links map to their screens.
 */
export function redirectSystemPath({ path }: { path: string; initial: boolean }): string {
  try {
    return rewriteSystemPath(path);
  } catch {
    return '/';
  }
}
