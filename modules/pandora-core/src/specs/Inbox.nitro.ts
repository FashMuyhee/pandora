import type { HybridObject } from 'react-native-nitro-modules';

/** Why another app handed Pandora files: "Open with" (`view`) or the share sheet (`send`). */
export type IncomingKind = 'view' | 'send';

/** A file another app handed over. */
export interface IncomingItem {
  /** content:// or file:// URI as received. */
  uri: string;
  /** Display name ("IMG_2291.jpg"); made up from the type when the sender gives none. */
  name: string;
  /** Bytes; -1 when unknown. */
  size: number;
  mimeType: string;
  /** Real path when the URI points at shared storage Pandora can read directly; '' otherwise. */
  path: string;
}

/** A share or "Open with" waiting to be handled. */
export interface IncomingIntent {
  kind: IncomingKind;
  items: IncomingItem[];
}

/** Files other apps send to Pandora (share sheet, "Open with"). Kotlin. */
export interface Inbox extends HybridObject<{ android: 'kotlin' }> {
  /** The share / "Open with" that launched or reached Pandora and hasn't been handled; taken once. */
  takePending(): IncomingIntent | undefined;
  /** Called (on any thread) when a new share or "Open with" arrives while Pandora is running. */
  setListener(listener: () => void): void;
  /**
   * Copies shared files into `folder` (" (2)" added when a name is taken). Resolves with one path
   * per URI, '' for any that couldn't be read.
   */
  importItems(uris: string[], names: string[], folder: string): Promise<string[]>;
  /**
   * A path Pandora's viewers can open for a received file: its real path when readable, otherwise
   * a copy in the app cache. '' when it can't be read.
   */
  openablePath(uri: string, name: string): Promise<string>;
  /**
   * Shows the system file picker (several files). Resolves with real paths when the picked files
   * are on storage Pandora reads directly, otherwise with copies in the app cache; empty when
   * cancelled.
   */
  pickFiles(): Promise<string[]>;
  /**
   * Sends Pandora's task to the background without finishing it (`moveTaskToBack`), so the app
   * that opened a file comes back and Pandora keeps its screens for next time.
   */
  returnToCaller(): void;
}
