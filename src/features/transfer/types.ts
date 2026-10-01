import type { FileEntry, JobState, TransferMode } from 'pandora-core';

/** Something on the clipboard: the entry plus where it lives. */
export interface ClipboardItem {
  entry: FileEntry;
  /** Absolute path of the item. */
  path: string;
}

/** Items waiting to be pasted somewhere. */
export interface Clipboard {
  mode: TransferMode;
  items: ClipboardItem[];
  /** Folder the items were taken from. */
  fromFolder: string;
}

/** What to do when an item's name is already taken at the destination. */
export type ConflictChoice = 'replace' | 'both' | 'skip';

/** One name clash between an incoming item and what's already in the destination. */
export interface Conflict {
  incoming: ClipboardItem;
  existing: FileEntry;
}

/** Live progress of a paste, for the paste bar. */
export interface TransferProgress {
  /** 0–1 by bytes (by items when there are no bytes to count). */
  fraction: number;
  itemsDone: number;
  itemsTotal: number;
  currentName: string;
  /** Waiting behind another job, running or paused (from Operations). */
  state: JobState;
}
