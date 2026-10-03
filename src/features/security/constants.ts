/** Security settings, saved together. */
export interface SecuritySettings {
  /** Ask for the passcode / fingerprint when Pandora opens. */
  appLock: boolean;
  /** Index into `LOCK_AFTER`: how long after leaving the app it locks (app lock and vault). */
  lockAfter: number;
  /** Block screenshots everywhere and hide Pandora's preview in Recents. */
  blockScreenshots: boolean;
}

/** Defaults: no app lock, lock right away, screenshots allowed outside the vault. */
export const DEFAULT_SECURITY: SecuritySettings = { appLock: false, lockAfter: 0, blockScreenshots: false };

/** "Lock after leaving" choices (Security artboard). */
export const LOCK_AFTER: { label: string; note: string; ms: number }[] = [
  { label: 'Instantly', note: 'right away', ms: 0 },
  { label: '1 min', note: 'after 1 minute', ms: 60_000 },
  { label: '5 min', note: 'after 5 minutes', ms: 300_000 },
  { label: '15 min', note: 'after 15 minutes', ms: 900_000 },
];

/** Passcode length (VaultSetup artboard). */
export const PASSCODE_LENGTH = 6;
