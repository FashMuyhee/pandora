import { useState } from 'react';

import { useVideoThumb } from '@/lib/videoThumbs';
import { fileUri } from '@/lib/fileUri';

/**
 * Background image for a Home category tile. Pictures load directly; videos use a JPEG frame
 * from the native layer.
 *
 * @param preview - Absolute path of the newest image or video, if any.
 * @param video - True when `preview` is a video.
 * @returns `uri`: a `file://` URI to draw, or undefined for the plain tile. `fail()`: call when
 *   the image can't be decoded.
 */
export function useCategoryPreview(preview: string | undefined, video: boolean) {
  const [failed, setFailed] = useState<string | null>(null);
  const thumb = useVideoThumb(video ? preview : undefined);
  const source = video ? (thumb.uri ?? undefined) : preview ? fileUri(preview) : undefined;
  const uri = preview && failed !== preview ? source : undefined;
  return { uri, fail: () => setFailed(preview ?? null) };
}
