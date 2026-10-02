import type { FileCategory } from 'pandora-core';

import type { CategoryGroupBy, CategoryView } from './types';

/** Display copy for each file category's screen. */
export const CATEGORY_COPY: Record<FileCategory, { title: string; noun: string }> = {
  photos: { title: 'Photos', noun: 'photo' },
  videos: { title: 'Videos', noun: 'video' },
  audio: { title: 'Audio', noun: 'audio file' },
  documents: { title: 'Documents', noun: 'document' },
  apps: { title: 'APKs', noun: 'APK' },
  archives: { title: 'Archives', noun: 'archive' },
  other: { title: 'Other files', noun: 'file' },
};

/** Most rows a category screen lists (newest first); totals still cover every file. */
export const CATEGORY_LIMIT = 5000;

/** View used until the user changes it: newest first, every file (so totals match Home). */
export const DEFAULT_CATEGORY_VIEW: CategoryView = { layout: 'list', sort: 'modified', order: 'a', group: 'none', showHidden: true };

/** Group-by choices in the category View options sheet. */
export const CATEGORY_GROUPS: { value: CategoryGroupBy; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'source', label: 'Location' },
  { value: 'date', label: 'Date' },
  { value: 'size', label: 'Size' },
];

/** Friendly names for apps whose media lives under Android/media/<package>. */
export const APP_NAMES: Record<string, string> = {
  'com.whatsapp': 'WhatsApp',
  'com.whatsapp.w4b': 'WhatsApp Business',
  'org.telegram.messenger': 'Telegram',
  'org.thoughtcrime.securesms': 'Signal',
  'com.instagram.android': 'Instagram',
  'com.snapchat.android': 'Snapchat',
  'com.facebook.orca': 'Messenger',
  'com.google.android.apps.photos': 'Google Photos',
};

/** Top-level folders whose subfolders name the source (DCIM/Camera → "Camera"). */
export const MEDIA_ROOTS: ReadonlySet<string> = new Set(['DCIM', 'Pictures', 'Movies', 'Music']);

/** Display names for common top-level folders. */
export const FOLDER_NAMES: Record<string, string> = { Download: 'Downloads', Android: 'App data' };
