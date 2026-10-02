/**
 * Lifted Stack brand colours, shared by the in-app mark and scripts/brand/render-icons.mjs
 * (keep the two in sync). The mark is fixed mint; it does not follow the user's accent.
 */

/** Faces of one isometric plate. */
export interface PlateFaces {
  top: string;
  left: string;
  right: string;
}

/** Brand colours for the app icon tile and the three plates. */
export const brand = {
  /** Icon tile gradient, top to bottom. */
  groundTop: '#123330',
  groundBottom: '#081211',
  mint: '#6FE0CF',
  /**
   * Bottom, middle and top plate. The lower plates are mint mixed into the tile ground at 38%
   * and 68%, drawn solid so a plate cleanly hides the one under it.
   */
  plates: [
    { top: '#326861', left: '#1E554E', right: '#194A43' },
    { top: '#4FA296', left: '#2C8075', right: '#246B62' },
    { top: '#6FE0CF', left: '#3BAE9E', right: '#2F8F82' },
  ] as const satisfies readonly PlateFaces[],
} as const;
