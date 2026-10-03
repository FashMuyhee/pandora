import type { CollectionKind } from '@/lib/navigation';

import type { CategoryGroupBy, CategoryView } from './types';

/** How a collection screen reads and what its chips sort files into. */
export interface CollectionConfig {
  title: string;
  /** Singular noun for counts ("video"). */
  noun: string;
  /** Appended to the count, e.g. " over 100 MB". */
  suffix?: string;
  /** Location chips (Camera, WhatsApp…) or file-type chips (Videos, Archives…). */
  chips: 'location' | 'type';
  /** Defaults that differ from `DEFAULT_CATEGORY_VIEW` (e.g. biggest first). */
  view?: Partial<CategoryView>;
}

/** Large files: anything at least this big, in bytes (the design's "Over 100 MB"). */
export const LARGE_FILE_BYTES = 100e6;

/** Every collection screen. */
export const COLLECTIONS: Record<CollectionKind, CollectionConfig> = {
  photos: { title: 'Photos', noun: 'photo', chips: 'location' },
  videos: { title: 'Videos', noun: 'video', chips: 'location' },
  audio: { title: 'Audio', noun: 'audio file', chips: 'location' },
  documents: { title: 'Documents', noun: 'document', chips: 'location' },
  apps: { title: 'APKs', noun: 'APK', chips: 'location' },
  archives: { title: 'Archives', noun: 'archive', chips: 'location' },
  other: { title: 'Other files', noun: 'file', chips: 'location' },
  large: { title: 'Large files', noun: 'file', suffix: ' over 100 MB', chips: 'type', view: { sort: 'size' } },
  recent: { title: 'Recent', noun: 'file', chips: 'type' },
  favourites: { title: 'Favourites', noun: 'favourite', chips: 'type' },
  tagged: { title: 'Tagged', noun: 'file', chips: 'type' },
  oldDownloads: { title: 'Old downloads', noun: 'file', suffix: ' untouched for 90 days', chips: 'type', view: { sort: 'size' } },
  installedApks: { title: 'Installed APKs', noun: 'APK', suffix: ' already installed', chips: 'location', view: { sort: 'size' } },
  screenshots: { title: 'Old screenshots', noun: 'screenshot', suffix: ' older than 30 days', chips: 'location', view: { sort: 'size' } },
  thumbnails: { title: 'Thumbnail caches', noun: 'thumbnail', chips: 'location', view: { sort: 'size' } },
};

/** Most rows a category or Large files screen lists; totals still cover every file. */
export const CATEGORY_LIMIT = 5000;

/** How many recent files "View all" lists. */
export const RECENT_LIMIT = 500;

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
