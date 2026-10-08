import { getStorageAccess } from 'pandora-core';
import { useEffect, useState } from 'react';

/**
 * A rendered PDF page as an image. Pages render natively on demand (only the ones a list
 * actually mounts) and are cached on disk, so scrolling back is instant.
 *
 * @param path - PDF path.
 * @param page - 0-based page index.
 * @param width - Pixel width to render at.
 * @returns A `file://` URI (while a sharper render for a new width is on its way, or if it fails,
 *   the previous one); undefined until the first render lands; null when the page can't be drawn.
 */
export function usePdfPage(path: string, page: number, width: number): string | null | undefined {
  const [done, setDone] = useState<{ uri: string | null } | null>(null);
  useEffect(() => {
    let live = true;
    getStorageAccess()
      .renderPdfPage(path, page, Math.round(width))
      .then((file) => live && setDone((prev) => (file ? { uri: `file://${file}` } : (prev ?? { uri: null }))))
      .catch(() => live && setDone((prev) => prev ?? { uri: null }));
    return () => {
      live = false;
    };
  }, [path, page, width]);
  return done ? done.uri : undefined;
}
