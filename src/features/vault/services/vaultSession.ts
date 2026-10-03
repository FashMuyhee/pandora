/**
 * The vault's state for the whole app: status, auto-lock (idle in the vault, or after leaving
 * the app), blocking screenshots while it's open, and files waiting to be moved in once it's
 * unlocked.
 */

import { getVault, type VaultStatus } from 'pandora-core';
import { AppState } from 'react-native';

import { LOCK_AFTER } from '@/features/security/constants';
import { locksHeld } from '@/features/security/services/lockHold';
import { readSecurity } from '@/features/security/services/securitySettings';

/** Locks after this long without a touch in the vault, in ms (VaultBrowser's "Auto-lock in"). */
export const VAULT_IDLE_MS = 5 * 60_000;

let status: VaultStatus | null = null;
let idleTimer: ReturnType<typeof setTimeout> | null = null;
let idleDeadline = 0;
let leftAt = 0;
/** Paths chosen with "Move to Vault" while it was locked; moved in after unlocking. */
let pendingImport: string[] = [];
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

/** Vault screens on screen right now (browser, recovery words, restore, a decrypted file). */
let secureScreens = 0;

/**
 * Marks a screen that shows private content as mounted or gone.
 *
 * @param shown - True on mount, false on unmount.
 */
export function setSecureScreen(shown: boolean): void {
  secureScreens = Math.max(0, secureScreens + (shown ? 1 : -1));
  applySecureWindow();
}

/** Screenshots are blocked on vault screens, or everywhere when the setting says so. */
export function applySecureWindow(): void {
  const secure = readSecurity().blockScreenshots || secureScreens > 0;
  try {
    getVault().setSecureWindow(secure);
  } catch {
    // The activity may not be ready yet; the next status change applies it.
  }
}

/** Reads the status again from the native side. */
export function refreshVault(): VaultStatus {
  status = getVault().status();
  applySecureWindow();
  emit();
  return status;
}

/** Current status (read once on first use). */
export function vaultStatus(): VaultStatus {
  return status ?? refreshVault();
}

/** Imports / exports running now; locking waits for them (they need the key). */
let work = 0;
let lockWhenDone = false;

/**
 * Keeps the key in memory until some vault work finishes; a lock asked for meanwhile happens then.
 *
 * @param done - Settles when the work ends.
 */
export function holdForWork(done: Promise<unknown>): void {
  work++;
  void done.finally(() => {
    work--;
    if (work === 0 && lockWhenDone) {
      lockWhenDone = false;
      lockVault();
    }
  });
}

/** Locks when no import / export is running, otherwise as soon as they finish. */
function lockWhenIdle(): void {
  if (work > 0) lockWhenDone = true;
  else lockVault();
}

/** Locks now: the key leaves memory and decrypted copies are deleted. */
export function lockVault(): void {
  stopIdle();
  getVault().lock();
  refreshVault();
}

/** Restarts the idle countdown (call on any touch in the vault). */
export function touchVault(): void {
  if (!vaultStatus().unlocked) return;
  if (idleTimer) clearTimeout(idleTimer);
  idleDeadline = Date.now() + VAULT_IDLE_MS;
  idleTimer = setTimeout(lockWhenIdle, VAULT_IDLE_MS);
}

/** Stops the idle countdown (the vault screen is covered, e.g. by the viewer). */
export function stopIdle(): void {
  if (idleTimer) clearTimeout(idleTimer);
  idleTimer = null;
  idleDeadline = 0;
}

/** When the idle lock fires (ms since the epoch), 0 when not running. */
export const vaultIdleDeadline = () => idleDeadline;

/** The phrase from `create`, kept only until the recovery screen has shown it. */
let setupPhrase: string[] = [];

/**
 * Keeps the phrase of a vault that was just created for the recovery screen.
 *
 * @param words - The 24 words.
 */
export function stashSetupPhrase(words: string[]): void {
  setupPhrase = words;
}

/** Takes (and forgets) the phrase of a vault that was just created; [] when there is none. */
export function takeSetupPhrase(): string[] {
  const w = setupPhrase;
  setupPhrase = [];
  return w;
}

/**
 * Files to move in once unlocked.
 *
 * @param paths - Absolute paths.
 */
export function queueImport(paths: string[]): void {
  pendingImport = paths;
}

/** Takes (and clears) the files waiting to be moved in. */
export function takePendingImport(): string[] {
  const p = pendingImport;
  pendingImport = [];
  return p;
}

/**
 * Subscribes to status changes (for `useSyncExternalStore`).
 *
 * @param listener - Called after every change.
 * @returns Unsubscribe.
 */
export function subscribeVault(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Leaving the app locks the vault right away, or after the "Lock after leaving" delay.
AppState.addEventListener('change', (state) => {
  if (locksHeld()) return;
  if (state === 'background') {
    leftAt = Date.now();
    if (LOCK_AFTER[readSecurity().lockAfter]?.ms === 0 && status?.unlocked) lockWhenIdle();
  } else if (state === 'active' && leftAt > 0) {
    const delay = LOCK_AFTER[readSecurity().lockAfter]?.ms ?? 0;
    if (status?.unlocked && Date.now() - leftAt >= delay) lockWhenIdle();
    leftAt = 0;
  }
});
