import { useSyncExternalStore } from 'react';

import type { Clipboard } from '../types';

/**
 * App-wide clipboard for Copy / Move. Lives outside React so it survives navigating between
 * folders (each folder screen is its own component tree).
 */
let current: Clipboard | null = null;
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/**
 * Replaces the clipboard (null clears it) and notifies every screen.
 *
 * @param next - New clipboard contents.
 */
export function setClipboard(next: Clipboard | null): void {
  current = next;
  listeners.forEach((l) => l());
}

/**
 * @returns The clipboard contents, or null when empty.
 */
export function readClipboard(): Clipboard | null {
  return current;
}

/**
 * Reactive clipboard contents.
 *
 * @returns The clipboard, re-rendering the caller whenever it changes.
 */
export function useClipboard(): Clipboard | null {
  return useSyncExternalStore(subscribe, readClipboard);
}
