/** Which built-in viewer opens a file. Pure, no React. */

import { extensionOf, kindOf } from '@/lib/files';

import { isTextFile } from './textLanguage';

/** Pandora's own viewers. */
export type ViewerKind = 'image' | 'video' | 'audio' | 'pdf' | 'text' | 'apk';

/**
 * Picks the built-in viewer for a file name.
 *
 * @param name - File name.
 * @returns The viewer, or null when only another app can open it (office files, archives, …).
 */
export function viewerKindOf(name: string): ViewerKind | null {
  const kind = kindOf({ name, kind: 'file' });
  if (kind === 'image' || kind === 'video' || kind === 'audio' || kind === 'pdf') return kind;
  if (extensionOf(name) === 'apk') return 'apk';
  if (isTextFile(name)) return 'text';
  return null;
}
