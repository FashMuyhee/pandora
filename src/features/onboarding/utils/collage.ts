import { COLLAGE_GAP, type CollageColumnSpec } from '../constants';

/**
 * Height of one full pass of a collage column (every tile plus the gap after it), which is how far
 * a drifting column travels before its repeated copy lines up with where it started.
 *
 * @param column - The column spec.
 * @returns Loop length in canvas px.
 */
export function columnLoopLength(column: CollageColumnSpec): number {
  return column.tiles.reduce((sum, t) => sum + t.h + COLLAGE_GAP, 0);
}
