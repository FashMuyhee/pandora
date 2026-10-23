/**
 * Live "files changed on storage" signal from MediaStore, fanned out to every subscriber. Other
 * apps' downloads, photos and deletions reach Pandora through it while Pandora is open.
 */

import { getStorageAccess } from 'pandora-core';
import { AppState } from 'react-native';

const listeners = new Set<() => void>();
let nativeListening = false;

/**
 * Calls `listener` when files on shared storage change while Pandora is in the foreground
 * (about a second after a burst of changes settles). Changes made while it is in the background
 * are left to the resume checks.
 *
 * @param listener - Called with no arguments.
 * @returns Unsubscribe.
 */
export function subscribeMediaChanges(listener: () => void): () => void {
  listeners.add(listener);
  if (!nativeListening) {
    nativeListening = true;
    try {
      getStorageAccess().setMediaListener(() => {
        if (AppState.currentState === 'active') listeners.forEach((l) => l());
      });
    } catch {
      // Older native build without the observer: resume and focus checks still refresh.
      nativeListening = false;
    }
  }
  return () => listeners.delete(listener);
}
