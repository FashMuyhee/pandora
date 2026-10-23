/**
 * Files other apps hand to Pandora. "Open with" opens the file in Pandora's viewer (or archive
 * browser); a share opens the Save screen. Shared items wait here until that screen takes them.
 */

import { getInbox, type IncomingIntent, type IncomingItem } from 'pandora-core';
import { BackHandler } from 'react-native';

import { openFile } from '@/features/viewer/services/openFile';
import { openReceive } from '@/lib/navigation';
import { keys, store } from '@/lib/store';

import { incomingFileHref } from '../utils/incomingRoute';

/** Items shared to Pandora, waiting for the Save screen. */
let shared: IncomingItem[] = [];
/** A launch intent taken while routing that the first screen can't show; handled once mounted. */
let deferred: IncomingIntent | null = null;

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
 * The first route when another app launched Pandora with "Open with": the file's viewer (or
 * archive browser) directly, so Home never shows in between. Takes the pending intent; one it
 * can't route (no viewer for the type) waits for `handlePendingIntent`.
 *
 * @returns The href to start on, or null to start on Home.
 */
export function launchRouteForIntent(): string | null {
  // Before onboarding the viewer is out of reach; leave the intent for after it.
  if (!store.getBoolean(keys.onboarded)) return null;
  const incoming = getInbox().takePending();
  if (!incoming || incoming.items.length === 0) return null;
  const href = incoming.kind === 'view' ? incomingFileHref(incoming.items[0]!) : null;
  if (!href) deferred = incoming;
  return href;
}

/**
 * Handles whatever share or "Open with" is pending. Safe to call repeatedly (each intent is taken
 * once).
 */
export async function handlePendingIntent(): Promise<void> {
  const inbox = getInbox();
  const incoming = deferred ?? inbox.takePending();
  deferred = null;
  if (!incoming || incoming.items.length === 0) return;
  if (incoming.kind === 'send') {
    shared = incoming.items;
    openReceive();
    return;
  }
  const item = incoming.items[0]!;
  const path = item.path || (await inbox.openablePath(item.uri, item.name));
  if (path) openFile(path, { external: true });
}

/**
 * Goes back to the app that opened a file in Pandora: Pandora's task moves to the background
 * (not finished), so it reopens on the same screens.
 */
export function returnToCaller(): void {
  try {
    getInbox().returnToCaller();
  } catch {
    // Older native build: Back's default still returns, though Android may finish the task.
    BackHandler.exitApp();
  }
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
