/** Geometry of the floating glass dock (Home artboard), in px. */
export const DOCK = {
  /** Collapsed item and active pill height / width. */
  item: 48,
  icon: 22,
  /** Horizontal padding inside the expanded (focused) item. */
  pad: 18,
  /** Space between icon and label in the focused item. */
  labelGap: 8,
  /** Space between items. */
  gap: 4,
  /** Inner padding of the dock. */
  inset: 8,
  /** Distance from the screen edge when the dock is left-aligned. */
  edge: 20,
  /** The label fades in once the pill has (mostly) landed, in ms. */
  labelDelay: 140,
} as const;

/** The Files tab moves the dock left so the create button fits beside it (Browser artboard). */
export const LEFT_ALIGNED_TAB = 'files';
