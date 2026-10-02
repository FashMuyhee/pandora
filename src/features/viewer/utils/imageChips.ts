/** Info chips under a picture in the viewer. Pure, no React. */

import type { FileEntry } from 'pandora-core';

import { extensionOf } from '@/lib/files';
import { formatBytes } from '@/lib/format';

/** Pixel size of a decoded image. */
export interface ImageSize {
  width: number;
  height: number;
}

/**
 * Chips for the Viewer artboard: "3024 × 3024", "2.1 MB", "JPEG".
 *
 * @param entry - The image file.
 * @param size - Decoded pixel size, once known.
 * @returns Chip labels in display order.
 */
export function imageChips(entry: FileEntry, size: ImageSize | null): string[] {
  const chips: string[] = [];
  if (size) chips.push(`${size.width} × ${size.height}`);
  chips.push(formatBytes(entry.size));
  const ext = extensionOf(entry.name);
  if (ext) chips.push(ext === 'jpg' ? 'JPEG' : ext.toUpperCase());
  return chips;
}
