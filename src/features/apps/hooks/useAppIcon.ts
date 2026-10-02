import { useEffect, useState } from 'react';

import { appIcon } from '../services/appList';

/**
 * An installed app's icon, keyed by package so a recycled row never shows another app's icon.
 *
 * @param pkg - Package name.
 * @returns A `file://` URI once ready, else null.
 */
export function useAppIcon(pkg: string): string | null {
  const [result, setResult] = useState<{ pkg: string; uri: string | null } | null>(null);
  useEffect(() => {
    let alive = true;
    void appIcon(pkg).then((png) => alive && setResult({ pkg, uri: png ? `file://${png}` : null }));
    return () => {
      alive = false;
    };
  }, [pkg]);
  return result?.pkg === pkg ? result.uri : null;
}
