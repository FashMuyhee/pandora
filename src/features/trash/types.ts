import type { TrashRecord } from 'pandora-core';

/** A trashed item plus the trash root (volume) it lives in. */
export interface TrashItem extends TrashRecord {
  /** Trash folder holding it, e.g. "/storage/emulated/0/.Pandora/Trash". */
  root: string;
}

/** Handle to something just moved to the trash, enough to restore it. */
export interface TrashedRef {
  root: string;
  id: string;
  /** Where it was before. */
  originalPath: string;
}
