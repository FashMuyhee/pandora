/** A user tag. */
export interface Tag {
  id: string;
  name: string;
  /** Hex colour from `TAG_COLORS`. */
  color: string;
}

/** Tags on one file or folder. */
export interface TaggedItem {
  path: string;
  /** Tag ids. */
  tags: string[];
}

/** Tags of something in the Trash, kept until it's restored (or deleted for good). */
export interface ParkedTags {
  /** Trash entry: `<trash root>/<id>`. */
  key: string;
  /** Tags of the trashed item (`''`) and anything inside it (`'/sub/path'`). */
  items: { suffix: string; tags: string[] }[];
}

/** Everything saved about tags. */
export interface TagData {
  tags: Tag[];
  items: TaggedItem[];
  /** Tags of trashed items, so Undo and Restore bring them back. */
  parked?: ParkedTags[];
}

/** How a tag sits on the items being edited. */
export type TagCoverage = 'all' | 'some' | 'none';
