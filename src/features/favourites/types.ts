/** A file marked with the heart in a viewer or the audio player. */
export interface Favourite {
  /** Absolute path. */
  path: string;
  /** When it was added (ms since epoch), for newest-first lists. */
  addedMs: number;
}
