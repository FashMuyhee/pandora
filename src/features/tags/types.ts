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

/** Everything saved about tags. */
export interface TagData {
  tags: Tag[];
  items: TaggedItem[];
}

/** How a tag sits on the items being edited. */
export type TagCoverage = 'all' | 'some' | 'none';
