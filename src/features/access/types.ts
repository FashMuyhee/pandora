/** A folder granted through the system picker (SAF fallback). */
export interface GrantedFolder {
  /** Tree URI returned by the picker; also the folder's identity. */
  uri: string;
  /** Display name. */
  name: string;
}

/**
 * How much storage Pandora can see.
 * all: All files access · folders: only picker-granted folders · none: nothing yet.
 */
export type AccessMode = 'all' | 'folders' | 'none';
