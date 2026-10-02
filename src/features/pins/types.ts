/** A file or folder pinned on Home. */
export interface Pin {
  /** Absolute path. */
  path: string;
  /** True for folders (opened in place); files open their containing folder. */
  folder: boolean;
}
