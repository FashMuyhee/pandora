/** Name rules for renaming a single file or folder. */

import { getPandoraCore } from 'pandora-core';

import { extensionOf } from '@/lib/files';

import type { NameCheck } from './validateName';

/** A name split at its extension. */
export interface NameParts {
  /** Everything before the last dot (the whole name for folders and dot files). */
  stem: string;
  /** Extension without the dot; '' when there is none. */
  ext: string;
}

/** Amber note shown under the field when the extension is involved. */
export interface ExtensionWarning {
  title: string;
  body: string;
  /** The extension is about to change: use the stronger amber. */
  strong: boolean;
}

/**
 * Splits a name into stem and extension. Folders never have an extension.
 *
 * @param name - Current name.
 * @param isFolder - Folders keep dots as part of the name.
 * @returns The parts; `ext` keeps its original case.
 */
export function splitName(name: string, isFolder: boolean): NameParts {
  if (isFolder || !extensionOf(name)) return { stem: name, ext: '' };
  const dot = name.lastIndexOf('.');
  return { stem: name.slice(0, dot), ext: name.slice(dot + 1) };
}

/**
 * Joins a stem and an extension.
 *
 * @param stem - Name without extension.
 * @param ext - Extension without the dot ('' for none).
 * @returns "stem.ext", or the stem alone.
 */
export function joinName(stem: string, ext: string): string {
  return ext ? `${stem}.${ext}` : stem;
}

/**
 * First character the file system rejects, for a precise error message.
 *
 * @param name - Candidate name.
 * @returns The offending character, or '' when there is none.
 */
export function forbiddenChar(name: string): string {
  return name.match(/[/\\:*?"<>|]/)?.[0] ?? '';
}

/**
 * Live validation for the Rename field (Rename artboard copy).
 *
 * @param candidate - The full new name.
 * @param original - The current name.
 * @param existing - Names in the folder (compared case-insensitively; `original` is ignored).
 * @returns Tone and message: muted while unchanged, bad when blocked, ok with a preview.
 */
export function validateRename(candidate: string, original: string, existing: ReadonlySet<string>): NameCheck {
  if (!candidate.trim()) return { tone: 'bad', message: 'Name can’t be empty' };
  const bad = forbiddenChar(candidate);
  if (bad) return { tone: 'bad', message: `Names can’t contain  ${bad}` };
  if (candidate === original) return { tone: 'muted', message: 'Type a new name' };
  if (candidate.length > 255) return { tone: 'bad', message: 'Too long, 255 characters max' };
  if (!getPandoraCore().isValidName(candidate)) return { tone: 'bad', message: 'Names can’t end with a space or a dot' };
  const lower = candidate.toLowerCase();
  const originalLower = original.toLowerCase();
  // A case-only change of the same name is fine.
  for (const n of existing) {
    const l = n.toLowerCase();
    if (l === lower && l !== originalLower) return { tone: 'bad', message: 'Something with this name is already here' };
  }
  return { tone: 'ok', message: `Will be saved as ${candidate}` };
}

/**
 * The amber extension note (Rename artboard).
 *
 * @param originalExt - Extension before editing ('' hides the note).
 * @param locked - "Keep extension" is on.
 * @param newExt - Extension of the candidate name.
 * @returns The note, or null when the file has no extension.
 */
export function extensionWarning(originalExt: string, locked: boolean, newExt: string): ExtensionWarning | null {
  if (!originalExt) return null;
  const dotted = `.${originalExt}`;
  if (locked) {
    return { title: `Changing ${dotted} can break this file`, body: 'It may open in the wrong app, or not at all. The name is selected without it.', strong: false };
  }
  if (newExt.toLowerCase() !== originalExt.toLowerCase()) {
    return { title: `Extension will change to ${newExt ? `.${newExt}` : 'nothing'}`, body: 'This file may open in the wrong app, or not at all.', strong: true };
  }
  return { title: 'Extension unlocked', body: `Edit with care: changing ${dotted} can make the file unopenable.`, strong: false };
}
