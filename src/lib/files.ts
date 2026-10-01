import type { FileEntry } from 'pandora-core';

import type { IconName } from '@/components/ui/Icon';
import type { FileKindTone } from '@/theme';

import { formatBytes, formatDate } from './format';

export type FileKind = FileKindTone;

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

export function extensionOf(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : '';
}

export function kindOf(entry: Pick<FileEntry, 'name' | 'kind'>): FileKind {
  if (entry.kind === 'directory') return 'folder';
  return EXT[extensionOf(entry.name)] ?? 'other';
}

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

/** "24 items" for folders, "248 KB · 09:14" for files (Browser artboard). */
export function entryMeta(entry: FileEntry): string {
  if (entry.kind === 'directory') {
    if (entry.childCount < 0) return formatDate(entry.modifiedMs);
    return entry.childCount === 1 ? '1 item' : `${entry.childCount.toLocaleString('en-US')} items`;
  }
  return `${formatBytes(entry.size)} · ${formatDate(entry.modifiedMs)}`;
}

export function joinPath(parent: string, name: string): string {
  return parent.endsWith('/') ? parent + name : `${parent}/${name}`;
}

export function basename(path: string): string {
  const trimmed = path.replace(/\/+$/, '');
  return trimmed.slice(trimmed.lastIndexOf('/') + 1) || trimmed;
}

/** Android/data and Android/obb stay private to each app, even with All files access. */
export function isRestrictedPath(path: string): boolean {
  return /\/Android\/(data|obb)(\/|$)/.test(path);
}

export const ERRNO = { EPERM: 1, ENOENT: 2, EACCES: 13, EEXIST: 17 } as const;
