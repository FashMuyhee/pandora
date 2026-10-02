/**
 * Files other apps hand to Pandora. "Open with" opens the file in Pandora's viewer (or archive
 * browser); a share opens the Save screen. Shared items wait here until that screen takes them.
 */

import { getInbox, type IncomingItem } from 'pandora-core';

import { openFile } from '@/features/viewer/services/openFile';
import { openReceive } from '@/lib/navigation';

/** Items shared to Pandora, waiting for the Save screen. */
let shared: IncomingItem[] = [];

/**
 * The shared items the Save screen should offer.
 *
 * @returns The items (empty when nothing was shared).
 */
export function sharedItems(): IncomingItem[] {
  return shared;
}

/** Forgets the shared items once saved or dismissed. */
export function clearShared(): void {
  shared = [];
}

/**
 * Handles whatever share or "Open with" is pending. Safe to call repeatedly (each intent is taken
 * once).
 */
export async function handlePendingIntent(): Promise<void> {
  const inbox = getInbox();
  const incoming = inbox.takePending();
  if (!incoming || incoming.items.length === 0) return;
  if (incoming.kind === 'send') {
    shared = incoming.items;
    openReceive();
    return;
  }
  const item = incoming.items[0]!;
  const path = item.path || (await inbox.openablePath(item.uri, item.name));
  if (path) openFile(path);
}

/**
 * Listens for shares and "Open with" that arrive while Pandora is running.
 *
 * @param onIntent - Called when one arrives.
 */
export function listenForIntents(onIntent: () => void): void {
  getInbox().setListener(onIntent);
}

/**
 * Copies shared items into a folder.
 *
 * @param items - What was shared.
 * @param folder - Destination folder.
 * @returns New paths (one per item, '' for failures).
 */
export function importShared(items: IncomingItem[], folder: string): Promise<string[]> {
  return getInbox().importItems(
    items.map((i) => i.uri),
    items.map((i) => i.name),
    folder,
  );
}
