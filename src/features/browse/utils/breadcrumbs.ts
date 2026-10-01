import { volumeFor, volumeShortName } from '@/features/access/utils/volumes';
import { basename } from '@/lib/files';

import type { Crumb, Location } from '../types';

/** Above this many crumbs, the middle collapses into "…". */
const MAX_CRUMBS = 3;

/**
 * Ancestors of a folder as tappable crumbs: "Internal / Download" for
 * /storage/emulated/0/Download/X. Long paths collapse to "Internal / … / parent".
 *
 * @param location - The folder on screen.
 * @returns Crumbs from the volume down to the parent (empty at a volume root).
 */
export function buildBreadcrumbs(location: Location): Crumb[] {
  if (location.kind === 'saf') return [{ label: 'Picked folders' }];
  const volume = volumeFor(location.path);
  if (!volume || location.path === volume.path) return [];
  const parts = location.path.slice(volume.path.length).split('/').filter(Boolean);
  const crumbs: Crumb[] = [{ label: volumeShortName(volume), target: volume.path }];
  let acc = volume.path;
  for (const part of parts.slice(0, -1)) {
    acc = `${acc}/${part}`;
    crumbs.push({ label: part, target: acc });
  }
  return crumbs.length > MAX_CRUMBS ? [crumbs[0]!, { label: '…' }, crumbs[crumbs.length - 1]!] : crumbs;
}

/**
 * Display name of a folder.
 *
 * @param location - The folder.
 * @returns Its last path segment, or the picker folder's name.
 */
export function locationName(location: Location): string {
  return location.kind === 'posix' ? basename(location.path) : location.name;
}

/**
 * Identity of a folder for caching and persistence.
 *
 * @param location - The folder.
 * @returns Its path or picker URI.
 */
export function locationKey(location: Location): string {
  return location.kind === 'posix' ? location.path : location.uri;
}
