/** Reading and saving text files for the text viewer. */

import { File } from 'expo-file-system';

import { notifyFileChanges } from '@/features/storage/services/fileChanges';

import { fileUri } from '@/lib/fileUri';

/** Bigger files aren't loaded into the viewer (they'd stall the JS thread); they open elsewhere. */
export const MAX_TEXT_BYTES = 2 * 1024 * 1024;

/** Result of loading a text file. */
export type TextLoad = { ok: true; text: string; size: number } | { ok: false; reason: 'tooLarge' | 'unreadable'; size: number };

/**
 * Reads a text file as UTF-8.
 *
 * @param path - Absolute path.
 * @returns The text, or why it couldn't be shown.
 */
export async function readTextFile(path: string): Promise<TextLoad> {
  const file = new File(fileUri(path));
  let size = 0;
  try {
    size = file.size;
    if (size > MAX_TEXT_BYTES) return { ok: false, reason: 'tooLarge', size };
    return { ok: true, text: await file.text(), size };
  } catch {
    return { ok: false, reason: 'unreadable', size };
  }
}

/**
 * Overwrites a text file and tells search and the media library it changed.
 *
 * @param path - Absolute path.
 * @param text - New contents (UTF-8).
 * @returns The new size in bytes, or null when the write failed.
 */
export function saveTextFile(path: string, text: string): number | null {
  try {
    const file = new File(fileUri(path));
    file.write(text);
    notifyFileChanges({ removed: [path], added: [path] });
    return file.size;
  } catch {
    return null;
  }
}
