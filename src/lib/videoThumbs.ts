/** Cached JPEG previews for video files, made by the native layer. */

import { getStorageAccess } from 'pandora-core';
import { useEffect, useState } from 'react';

/** Longest side of cached video previews; covers a gallery tile at 3x density. */
const VIDEO_THUMB_PX = 512;
/** One request per video per launch. */
const pending = new Map<string, Promise<string>>();

/**
 * Asks the native layer for a JPEG preview of a video. It uses the media library's thumbnail or
 * the first frame and caches it, so long recordings are never decoded by the image view.
 *
 * @param path - Absolute path of the video file.
 * @returns A promise of the JPEG's absolute path, or '' when no preview can be made.
 */
export function videoThumb(path: string): Promise<string> {
  let request = pending.get(path);
  if (!request) {
    request = getStorageAccess()
      .videoThumbnail(path, VIDEO_THUMB_PX)
      .catch(() => '');
    pending.set(path, request);
  }
  return request;
}

/**
 * React wrapper around `videoThumb`. Results are keyed by path, so a recycled list cell never
 * shows the previous video's frame while the new one loads.
 *
 * @param path - Absolute video path, or `undefined` to skip (e.g. the entry is not a video).
 * @returns `uri`: a `file://` URI once ready, else null. `failed`: no preview could be made.
 */
export function useVideoThumb(path: string | undefined): { uri: string | null; failed: boolean } {
  const [result, setResult] = useState<{ path: string; uri: string | null } | null>(null);

  useEffect(() => {
    if (!path) return;
    let alive = true;
    videoThumb(path).then((jpeg) => {
      if (alive) setResult({ path, uri: jpeg ? `file://${jpeg}` : null });
    });
    return () => {
      alive = false;
    };
  }, [path]);

  const current = path && result?.path === path ? result : null;
  return { uri: current?.uri ?? null, failed: current !== null && current.uri === null };
}
