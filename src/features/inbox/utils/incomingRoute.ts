/** Where a file opened from another app ("Open with") lands. Pure, no React. */

import { isBrowsableArchive } from '@/features/archives/utils/archiveTree';
import { viewerKindOf } from '@/features/viewer/utils/viewerKind';

/** The parts of a received file that decide its screen. */
export interface IncomingFileRef {
  /** content:// or file:// URI as received. */
  uri: string;
  /** Display name, used to pick the viewer. */
  name: string;
  /** Real path when Pandora can read it directly; '' otherwise. */
  path: string;
}

/**
 * Builds the route that shows a received file straight away, so the app opens on the viewer
 * instead of Home. Files without a readable path go to the viewer by URI; it copies them to the
 * cache while showing a spinner. `external=1` marks the screen as opened for another app, so
 * closing it returns there.
 *
 * @param file - The received file.
 * @returns The href, or null when Pandora has no viewer for the type (another app opens it).
 */
export function incomingFileHref(file: IncomingFileRef): string | null {
  const archive = isBrowsableArchive(file.name);
  if (!archive && !viewerKindOf(file.name)) return null;
  if (file.path) return `/${archive ? 'archive' : 'viewer'}?path=${encodeURIComponent(file.path)}&external=1`;
  return `/viewer?uri=${encodeURIComponent(file.uri)}&name=${encodeURIComponent(file.name)}&external=1`;
}
