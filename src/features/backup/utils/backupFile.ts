/** The settings backup file format. Pure functions. */

import { keys } from '@/lib/store';

/** Format marker and version written into every backup. */
const FORMAT = 'pandora-settings';
const VERSION = 1;

/**
 * Keys that travel in a backup. Left out on purpose: picked-folder grants (tied to this
 * install), scan caches, onboarding state and anything about the vault.
 */
export const BACKUP_KEYS: string[] = [
  keys.theme,
  keys.viewDefault,
  keys.viewPerFolder,
  keys.toolsView,
  keys.analyzerView,
  keys.trashRetention,
  keys.recentDestinations,
  keys.pins,
  keys.favourites,
  keys.tags,
  keys.security,
  keys.files,
];

/** JSON kind of each backed-up value (per-category views are objects too). */
const KINDS: Record<string, string[]> = {
  [keys.theme]: ['object'],
  [keys.viewDefault]: ['object'],
  [keys.viewPerFolder]: ['object'],
  [keys.toolsView]: ['string'],
  [keys.analyzerView]: ['string'],
  [keys.trashRetention]: ['number'],
  [keys.recentDestinations]: ['array'],
  [keys.pins]: ['array', 'null'],
  [keys.favourites]: ['array'],
  [keys.tags]: ['object'],
  [keys.security]: ['object'],
  [keys.files]: ['object'],
};

function kindOf(value: unknown): string {
  if (value === null) return 'null';
  return Array.isArray(value) ? 'array' : typeof value;
}

/**
 * Whether a stored string is valid JSON of the kind the app reads for its key. Settings hooks
 * parse stored values while rendering, so a malformed or wrongly shaped value from a backup
 * would crash the app on every launch.
 *
 * @param key - MMKV key.
 * @param raw - Stored string from the backup.
 * @returns True when it's safe to restore.
 */
function isValidValue(key: string, raw: string): boolean {
  try {
    return (KINDS[key] ?? ['object']).includes(kindOf(JSON.parse(raw)));
  } catch {
    return false;
  }
}

/**
 * Whether a storage key belongs in a backup (fixed keys, plus the per-category views).
 *
 * @param key - MMKV key.
 * @returns True when it's exported and restored.
 */
export function isBackupKey(key: string): boolean {
  return BACKUP_KEYS.includes(key) || key.startsWith(`${keys.categoryView}.`);
}

/** A parsed backup. */
export interface SettingsBackup {
  createdMs: number;
  /** Raw stored strings by key. */
  values: Record<string, string>;
}

/**
 * Serialises a backup.
 *
 * @param values - Raw stored strings by key.
 * @param createdMs - Time of the export.
 * @returns Pretty JSON text.
 */
export function encodeBackup(values: Record<string, string>, createdMs: number): string {
  return JSON.stringify({ format: FORMAT, version: VERSION, createdMs, values }, null, 2);
}

/**
 * Parses and checks a backup file.
 *
 * @param text - File contents.
 * @returns The backup with only known keys, or null when it isn't a Pandora settings backup.
 */
export function decodeBackup(text: string): SettingsBackup | null {
  try {
    const data = JSON.parse(text) as { format?: string; version?: number; createdMs?: number; values?: Record<string, unknown> };
    if (data.format !== FORMAT || typeof data.values !== 'object' || !data.values) return null;
    const values: Record<string, string> = {};
    for (const [k, v] of Object.entries(data.values)) if (isBackupKey(k) && typeof v === 'string' && isValidValue(k, v)) values[k] = v;
    return { createdMs: typeof data.createdMs === 'number' ? data.createdMs : 0, values };
  } catch {
    return null;
  }
}

/**
 * File name for a backup made at `date`: "pandora-settings-20261003.json".
 *
 * @param date - Export time.
 * @returns The file name.
 */
export function backupName(date: Date): string {
  return `pandora-settings-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}.json`;
}
