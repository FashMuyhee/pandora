/** Friendly "where did this file come from" labels for category lists. */

import type { SearchHit } from 'pandora-core';

import { KIND_TITLES } from '@/features/browse/constants';
import { kindOf } from '@/lib/files';

import { APP_NAMES, FOLDER_NAMES, MEDIA_ROOTS, type CollectionConfig } from '../constants';
import type { CategoryItem, SourceCount } from '../types';

/** "com.example.app" → "App" for packages without a known name. */
function packageLabel(pkg: string): string {
  const last = pkg.split('.').pop() ?? pkg;
  return last.charAt(0).toUpperCase() + last.slice(1);
}

/** Legacy (pre-Android 11) top-level WhatsApp folders → app name. */
const LEGACY_WHATSAPP: Record<string, string> = { WhatsApp: 'WhatsApp', 'WhatsApp Business': 'WhatsApp Business' };

/**
 * Which part of WhatsApp a file comes from: Received, Sent, Private, Status (the status cache),
 * Cache (WhatsApp's hidden working folders: .Shared, .Thumbs, .trash…) or Other (stickers,
 * profile photos, GIFs, wallpapers, AI media…).
 *
 * @param app - "WhatsApp" or "WhatsApp Business".
 * @param rest - Folders under the app's media folder, e.g. ["WhatsApp", "Media", "WhatsApp Images", "Sent"].
 * @returns e.g. "WhatsApp Sent".
 */
export function whatsAppSource(app: string, rest: string[]): string {
  const media = rest.indexOf('Media');
  // Outside Media: WhatsApp's own hidden folders (.Shared, .Thumbs, .StickerThumbs, .trash).
  if (media < 0) return rest.some((p) => p.startsWith('.')) ? `${app} Cache` : `${app} Other`;
  const [folder, sub] = rest.slice(media + 1);
  if (!folder) return `${app} Other`;
  if (folder === '.Statuses') return `${app} Status`;
  // "WhatsApp Images", "WhatsApp Video", "WhatsApp Documents", "WhatsApp Audio" hold what was received.
  const received = /(Images|Video|Documents|Audio)$/.test(folder);
  if (!received) return `${app} Other`;
  if (sub === 'Sent') return `${app} Sent`;
  if (sub === 'Private') return `${app} Private`;
  return `${app} Received`;
}

/**
 * Location label for a folder: the app for Android/media (WhatsApp split into Received, Sent,
 * Private, Status and Other), the album for DCIM / Pictures / Movies / Music subfolders (Camera,
 * Screenshots), else the top-level folder.
 *
 * @param parentPath - Absolute folder holding the file.
 * @param root - Storage root the folder is under.
 * @returns e.g. "Camera", "WhatsApp", "Downloads", "Internal storage".
 */
export function sourceOf(parentPath: string, root: string): string {
  const rel = parentPath.startsWith(root) ? parentPath.slice(root.length) : parentPath;
  const parts = rel.split('/').filter(Boolean);
  const [top, second, third] = parts;
  if (!top) return 'Internal storage';
  if (top === 'Android' && second === 'media' && third) {
    const app = APP_NAMES[third] ?? packageLabel(third);
    return app.startsWith('WhatsApp') ? whatsAppSource(app, parts.slice(3)) : app;
  }
  if (LEGACY_WHATSAPP[top]) return whatsAppSource(LEGACY_WHATSAPP[top]!, ['', ...parts]);
  if (MEDIA_ROOTS.has(top) && second) return second.replace(/^\./, '');
  return FOLDER_NAMES[top] ?? top;
}

/**
 * Short, readable folder for a file in lists where full paths get cut off: app media becomes
 * "WhatsApp · Documents/Sent" (the app's own folder names trimmed), anything else its path from
 * the storage root ("DCIM/Camera", "Download"), or "Internal storage" at the root.
 *
 * @param parentPath - Absolute folder holding the file.
 * @param root - Storage root the folder is under.
 * @returns The label.
 */
export function friendlyLocation(parentPath: string, root: string): string {
  const rel = parentPath.startsWith(root) ? parentPath.slice(root.length) : parentPath;
  const parts = rel.split('/').filter(Boolean);
  if (parts.length === 0) return 'Internal storage';
  if (parts[0] === 'Android' && parts[1] === 'media' && parts[2]) {
    const app = APP_NAMES[parts[2]] ?? packageLabel(parts[2]);
    // WhatsApp/Media/WhatsApp Documents/Sent → Documents/Sent (and newer WhatsApp's
    // accounts/<id>/ level is dropped too)
    const tail = parts
      .slice(3)
      .filter((p, i, all) => !(i === 0 && p === app) && p !== 'Media' && p !== 'accounts' && !(all[i - 1] === 'accounts' && /^\d+$/.test(p)))
      .map((p) => (p.startsWith(`${app} `) ? p.slice(app.length + 1) : p));
    return tail.length > 0 ? `${app} · ${tail.join('/')}` : app;
  }
  return parts.join('/');
}

/**
 * Adds paths and chip labels to raw hits.
 *
 * @param hits - Hits from the core.
 * @param root - Storage root they were listed under.
 * @param chips - Label files by location (Camera, WhatsApp…) or by type (Videos, Archives…).
 * @returns One item per hit, in the same order.
 */
export function toItems(hits: SearchHit[], root: string, chips: CollectionConfig['chips'] = 'location'): CategoryItem[] {
  if (chips === 'type') return hits.map((hit) => ({ hit, path: `${hit.parentPath}/${hit.entry.name}`, source: KIND_TITLES[kindOf(hit.entry)] }));
  // Many files share a folder, so each folder's label is worked out once.
  const labels = new Map<string, string>();
  return hits.map((hit) => {
    let source = labels.get(hit.parentPath);
    if (source === undefined) {
      source = sourceOf(hit.parentPath, root);
      labels.set(hit.parentPath, source);
    }
    return { hit, path: `${hit.parentPath}/${hit.entry.name}`, source };
  });
}

/**
 * Locations with how many files each holds, busiest first (the filter chips).
 *
 * @param items - Items to count.
 * @returns Counts per source, sorted by count then name.
 */
export function countSources(items: CategoryItem[]): SourceCount[] {
  const counts = new Map<string, number>();
  for (const i of items) counts.set(i.source, (counts.get(i.source) ?? 0) + 1);
  return [...counts].map(([source, count]) => ({ source, count })).sort((a, b) => b.count - a.count || a.source.localeCompare(b.source));
}
