import { getStorageAccess } from 'pandora-core';
import { useEffect, useState } from 'react';

/**
 * A rendered PDF page as an image. Pages render natively on demand (only the ones a list
 * actually mounts) and are cached on disk, so scrolling back is instant.
 *
 * @param path - PDF path.
 * @param page - 0-based page index.
 * @param width - Pixel width to render at.
 * @returns A `file://` URI, or null while rendering (or when the page can't be drawn).
 */
export function usePdfPage(path: string, page: number, width: number): string | null {
  const [uri, setUri] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    getStorageAccess()
      .renderPdfPage(path, page, Math.round(width))
      .then((file) => live && setUri(file ? `file://${file}` : null))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [path, page, width]);
  return uri;
}
