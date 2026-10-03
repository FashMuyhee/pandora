/** "Date created" for files: when each first appeared on the phone (MediaStore), cached per path. */

import { getStorageAccess } from 'pandora-core';

/** Dates already looked up this session (only known ones; unknown paths are asked again). */
const cache = new Map<string, number>();

/**
 * When each file first appeared on the phone.
 *
 * @param paths - Absolute file paths.
 * @returns Path → time in ms, for the paths the media library knows.
 */
export async function loadAddedDates(paths: string[]): Promise<Map<string, number>> {
  const missing = paths.filter((p) => !cache.has(p));
  if (missing.length > 0) {
    const times = await getStorageAccess()
      .addedDates(missing)
      .catch(() => [] as number[]);
    missing.forEach((p, i) => {
      if (times[i]) cache.set(p, times[i]!);
    });
  }
  const out = new Map<string, number>();
  for (const p of paths) {
    const t = cache.get(p);
    if (t) out.set(p, t);
  }
  return out;
}
