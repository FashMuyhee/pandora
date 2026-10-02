/** Compress sheet rules: name, password strength and size estimate. Pure, no React. */

import type { ArchiveFormat, FileEntry } from 'pandora-core';

import type { ValidationTone } from '@/components/ui/ValidationHint';
import { validateName } from '@/features/browse/utils/validateName';
import { kindOf } from '@/lib/files';

import { ARCHIVE_FORMATS, PASSWORD_MIN, PASSWORD_STRONG } from '../constants';

/** A verdict line under a field. */
export interface FieldCheck {
  tone: ValidationTone;
  message: string;
  /** The form can be submitted with this value. */
  ok: boolean;
}

/**
 * Extension a format adds.
 *
 * @param format - Archive format.
 * @returns ".zip", ".7z" or ".tar.gz".
 */
export function formatExt(format: ArchiveFormat): string {
  return ARCHIVE_FORMATS.find((f) => f.value === format)!.ext;
}

/**
 * Suggested archive name: the item's name for one item (without its extension), else the folder's.
 *
 * @param entries - Items being packed.
 * @param folderName - Folder they are in.
 * @returns A name without extension.
 */
export function defaultArchiveName(entries: FileEntry[], folderName: string): string {
  if (entries.length === 1) {
    const e = entries[0]!;
    const dot = e.kind === 'file' ? e.name.lastIndexOf('.') : -1;
    return dot > 0 ? e.name.slice(0, dot) : e.name;
  }
  return folderName || 'Archive';
}

/**
 * Checks the archive name against name rules and what's already in the folder.
 *
 * @param name - Typed name, without extension.
 * @param ext - Extension the format adds.
 * @param existing - Names in the destination folder.
 * @param where - Folder label for the OK message ("DCIM / Trip").
 * @returns The verdict.
 */
export function checkArchiveName(name: string, ext: string, existing: Set<string>, where: string): FieldCheck {
  if (!name.trim()) return { tone: 'bad', message: 'Give the archive a name', ok: false };
  const check = validateName(`${name.trim()}${ext}`, existing, 'file');
  if (check.tone !== 'ok') return { tone: 'bad', message: check.message, ok: false };
  return { tone: 'ok', message: `Saved in ${where}`, ok: true };
}

/**
 * Password strength for an encrypted archive.
 *
 * @param password - Typed password.
 * @returns Too short (blocks), OK, or strong.
 */
export function checkPassword(password: string): FieldCheck {
  if (password.length < PASSWORD_MIN) return { tone: 'bad', message: `Use at least ${PASSWORD_MIN} characters`, ok: false };
  if (password.length < PASSWORD_STRONG) return { tone: 'warn', message: 'OK · longer is stronger', ok: true };
  return { tone: 'ok', message: 'Strong password', ok: true };
}

/** Bytes split by whether they still shrink (text, documents) or are already compressed (media). */
export interface SizeMix {
  packed: number;
  compressible: number;
}

/**
 * Splits items into already-compressed and compressible bytes.
 *
 * @param items - Items with their sizes (folders: everything inside, when known).
 * @returns The mix.
 */
export function sizeMix(items: { entry: FileEntry; bytes: number }[]): SizeMix {
  const mix = { packed: 0, compressible: 0 };
  for (const { entry, bytes } of items) {
    const kind = kindOf(entry);
    // Photos, video, audio, apps and archives are compressed already; folders count as media
    // because on a phone they mostly hold photos.
    if (kind === 'doc' || kind === 'sheet' || kind === 'other') mix.compressible += bytes;
    else mix.packed += bytes;
  }
  return mix;
}

/**
 * Rough archive size for the estimate card.
 *
 * @param mix - Bytes by compressibility.
 * @param level - 0 Store … 3 Max.
 * @param format - 7z squeezes a little more.
 * @returns Estimated bytes.
 */
export function estimateArchiveBytes(mix: SizeMix, level: number, format: ArchiveFormat): number {
  if (level === 0) return mix.packed + mix.compressible;
  const bonus = format === '7z' ? 0.03 : 0;
  const media = [1, 0.97, 0.96, 0.95][level]! - bonus / 3;
  const text = [1, 0.45, 0.35, 0.3][level]! - bonus;
  return mix.packed * media + mix.compressible * text;
}
