import { getStorageAccess } from 'pandora-core';

/** Longest side of cached video previews; covers a gallery tile at 3x density. */
const VIDEO_THUMB_PX = 512;
/** One request per video per launch. */
const pending = new Map<string, Promise<string>>();

/**
 * Path of a JPEG preview for the video at `path` ('' when none can be made). The core takes the
 * media library's thumbnail or the first frame and caches it, so long recordings are never
 * decoded by the image view.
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
