import { createContext } from 'react';

/** What a `DockItem` needs from its `GlassDock`. */
export interface DockContextValue {
  /** Reports the focused tab so the dock can lay out around it. */
  setFocused: (name: string) => void;
  /** Current width of the item for tab `name`, in px. */
  widthOf: (name: string) => number;
}

/** Shared between `GlassDock` and its `DockItem` children. */
export const DockContext = createContext<DockContextValue | null>(null);
