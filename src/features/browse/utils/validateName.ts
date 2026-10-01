/** Name rules for creating files and folders. */

import { getPandoraCore } from 'pandora-core';

import { ERRNO, isPermissionError } from '@/lib/files';

import type { NewKind } from '../types';

/** ok: can create · bad: blocked, shown in red · muted: nothing typed yet. */
export type NameTone = 'ok' | 'bad' | 'muted';

/** Validation verdict shown under the name field. */
export interface NameCheck {
  tone: NameTone;
  message: string;
}

/** Characters Android file systems reject, for the hint under the field. */
export const FORBIDDEN_CHARS = '/ \\ : * ? " < > |';

/**
 * Live validation for the New item name field.
 *
 * @param name - What the user typed.
 * @param existing - Names already in the folder (compared case-insensitively).
 * @param kind - Folder or file, for the empty-state wording.
 * @returns The tone and message to show.
 */
export function validateName(name: string, existing: Set<string>, kind: NewKind): NameCheck {
  const trimmed = name.trim();
  if (!trimmed) return { tone: 'muted', message: kind === 'folder' ? 'Give the folder a name' : 'Give the file a name' };
  if (!getPandoraCore().isValidName(trimmed)) {
    if (/[/\\:*?"<>|]/.test(trimmed)) return { tone: 'bad', message: 'That character is not allowed in names' };
    if (/[ .]$/.test(trimmed)) return { tone: 'bad', message: 'Names cannot end with a space or a dot' };
    return { tone: 'bad', message: 'That name is not allowed' };
  }
  const lower = trimmed.toLowerCase();
  for (const n of existing) if (n.toLowerCase() === lower) return { tone: 'bad', message: `${trimmed} already exists here` };
  return { tone: 'ok', message: 'Looks good' };
}

/**
 * Final on-disk name: trimmed, with ".txt" added to text files typed without an extension.
 *
 * @param name - What the user typed.
 * @param kind - Folder or file.
 * @returns The name to create.
 */
export function finalItemName(name: string, kind: NewKind): string {
  const trimmed = name.trim();
  return kind === 'file' && !trimmed.includes('.') ? `${trimmed}.txt` : trimmed;
}

/**
 * Explains a failed create.
 *
 * @param errno - Error number from the native core.
 * @param name - The name that was attempted.
 * @returns A user-facing error message.
 */
export function createErrorMessage(errno: number, name: string): string {
  if (errno === ERRNO.EEXIST) return `${name} already exists here`;
  if (isPermissionError(errno)) return 'Pandora is not allowed to write here';
  return `Could not create it (error ${errno})`;
}
