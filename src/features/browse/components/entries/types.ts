import type { FileEntry } from 'pandora-core';

/** Props shared by `EntryRow` and `EntryTile`. */
export interface EntryItemProps {
  entry: FileEntry;
  /** Absolute path for file:// thumbnails; omitted for picker (SAF) folders. */
  path?: string;
  /** Stable handler shared by every row, so recycled rows don't re-render on parent updates. */
  onOpen: (entry: FileEntry) => void;
  onLongPress?: (entry: FileEntry) => void;
  /** Position among the first visible rows, for the staggered "arrive" motion. */
  arriveIndex?: number;
  /** Selection mode is on: show the selection circle. */
  selecting?: boolean;
  /** This entry is selected. */
  selected?: boolean;
}
