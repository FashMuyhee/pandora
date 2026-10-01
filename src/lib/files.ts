/** File-kind detection and path helpers shared by every feature. Pure functions, no React. */

import type { FileEntry } from 'pandora-core';

import type { IconName } from '@/components/ui/Icon';
import type { FileKindTone } from '@/theme';

import { formatBytes, formatDate } from './format';

/** Visual category of a file, which picks its icon and tint (see `theme.colors.kinds`). */
export type FileKind = FileKindTone;

/** Lower-case extension → kind lookup, built once from the lists below. */
const EXT: Record<string, FileKind> = {};
const add = (kind: FileKind, exts: string) => exts.split(' ').forEach((e) => (EXT[e] = kind));
add('image', 'jpg jpeg png gif webp heic heif bmp dng avif');
add('video', 'mp4 mkv mov webm avi 3gp m4v');
add('audio', 'mp3 m4a aac flac wav ogg opus amr');
add('pdf', 'pdf');
add('sheet', 'xls xlsx ods csv');
add('doc', 'doc docx odt txt md rtf epub ppt pptx odp json xml html');
add('apk', 'apk apks xapk aab');
add('archive', 'zip rar 7z tar gz tgz bz2 xz');

/** Kinds that count as "documents" in filters and search groups. */
const DOCUMENT_KINDS: ReadonlySet<FileKind> = new Set(['pdf', 'sheet', 'doc']);

/**
 * Extension of a file name, lower-cased and without the dot.
 *
 * @param name - File name, e.g. "Report.PDF".
 * @returns "pdf", or "" when there is none (dot files like ".nomedia" have none).
 */
export function extensionOf(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : '';
}

/**
 * Classifies an entry by its extension.
 *
 * @param entry - Anything with a `name` and a `kind` (file or directory).
 * @returns The entry's `FileKind`; directories are always "folder".
 */
export function kindOf(entry: Pick<FileEntry, 'name' | 'kind'>): FileKind {
  if (entry.kind === 'directory') return 'folder';
  return EXT[extensionOf(entry.name)] ?? 'other';
}

/**
 * True for PDFs, spreadsheets and text/office documents.
 *
 * @param kind - A file kind from `kindOf`.
 * @returns Whether the kind belongs in the "Docs" filter.
 */
export function isDocumentKind(kind: FileKind): boolean {
  return DOCUMENT_KINDS.has(kind);
}

/** Icon drawn for each file kind. */
export const kindIcon: Record<FileKind, IconName> = {
  folder: 'folder',
  pdf: 'pdf',
  sheet: 'sheet',
  apk: 'apk',
  archive: 'archive',
  audio: 'audio',
  doc: 'document',
  image: 'image',
  video: 'video',
  other: 'file',
};

/**
 * Secondary line under an entry name (Browser artboard).
 *
 * @param entry - A listed file or folder.
 * @returns "24 items" for folders (or their date when uncounted), "248 KB · 09:14" for files.
 */
export function entryMeta(entry: FileEntry): string {
  if (entry.kind === 'directory') {
    if (entry.childCount < 0) return formatDate(entry.modifiedMs);
    return entry.childCount === 1 ? '1 item' : `${entry.childCount.toLocaleString('en-US')} items`;
  }
  return `${formatBytes(entry.size)} · ${formatDate(entry.modifiedMs)}`;
}

/**
 * Joins a folder path and a child name with exactly one slash.
 *
 * @param parent - Absolute folder path, with or without a trailing slash.
 * @param name - Child file or folder name.
 * @returns The child's absolute path.
 */
export function joinPath(parent: string, name: string): string {
  return parent.endsWith('/') ? parent + name : `${parent}/${name}`;
}

/**
 * Last segment of a path.
 *
 * @param path - Absolute or relative path; trailing slashes are ignored.
 * @returns The file or folder name.
 */
export function basename(path: string): string {
  const trimmed = path.replace(/\/+$/, '');
  return trimmed.slice(trimmed.lastIndexOf('/') + 1) || trimmed;
}

/**
 * Parent folder of a path.
 *
 * @param path - Absolute path.
 * @returns The parent path, or "/" at the root.
 */
export function dirname(path: string): string {
  return path.slice(0, path.lastIndexOf('/')) || '/';
}

/**
 * Android/data and Android/obb stay private to each app, even with All files access.
 *
 * @param path - Absolute path.
 * @returns True when the path is inside one of those folders.
 */
export function isRestrictedPath(path: string): boolean {
  return /\/Android\/(data|obb)(\/|$)/.test(path);
}

/** POSIX error numbers the native core returns that the UI explains to the user. */
export const ERRNO = { EPERM: 1, ENOENT: 2, EACCES: 13, EEXIST: 17, ECANCELED: 125 } as const;

/**
 * True when an errno means "not allowed" (EACCES or EPERM).
 *
 * @param errno - Error number from the native core.
 * @returns Whether the failure was a permission denial.
 */
export function isPermissionError(errno: number): boolean {
  return errno === ERRNO.EACCES || errno === ERRNO.EPERM;
}
