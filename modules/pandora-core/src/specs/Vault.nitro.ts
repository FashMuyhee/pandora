import type { HybridObject } from 'react-native-nitro-modules';

/** The vault as of the call. */
export interface VaultStatus {
  /** A vault exists on this phone's storage. */
  exists: boolean;
  /** The passcode / fingerprint keys are on this phone (false after a reinstall: recover with the phrase). */
  ready: boolean;
  /** The key is in memory and files can be read. */
  unlocked: boolean;
  /** Fingerprint unlock is set up. */
  biometricEnabled: boolean;
  /** The phone has a strong fingerprint / face sensor with something enrolled. */
  biometricAvailable: boolean;
  /** Wrong passcodes in a row. */
  failedAttempts: number;
  /** Passcode entry is blocked until this time (ms); 0 when not blocked. */
  lockedUntilMs: number;
  /** When the passcode was last set (ms). */
  passcodeChangedMs: number;
  /** When the recovery phrase was last shown (ms). */
  phraseShownMs: number;
}

/** A file in the vault (decrypted metadata). */
export interface VaultItem {
  id: string;
  /** Original file name. */
  name: string;
  size: number;
  modifiedMs: number;
  addedMs: number;
  /** Folder it came from (where "Move out" puts it back). */
  fromFolder: string;
  /** Decrypted thumbnail in the app cache (wiped on lock); '' when there is none. */
  thumbPath: string;
}

/** Result of a passcode attempt: 0 = unlocked, else an error. */
export type UnlockResult = 'ok' | 'wrong' | 'blocked' | 'notReady' | 'failed';

/** Pandora's private, encrypted vault (Kotlin: Tink AES-256-GCM, Android Keystore, BiometricPrompt). */
export interface Vault extends HybridObject<{ android: 'kotlin' }> {
  status(): VaultStatus;
  /**
   * Creates the vault with a 6-digit passcode (optionally fingerprint too) and returns the 24-word
   * recovery phrase, shown once. The vault is unlocked afterwards.
   */
  create(passcode: string, biometric: boolean): Promise<string[]>;
  unlockWithPasscode(passcode: string): Promise<UnlockResult>;
  /** Shows the fingerprint prompt; resolves true once unlocked. */
  unlockWithBiometric(title: string): Promise<boolean>;
  /** Unlocks with the recovery phrase and sets a new passcode (e.g. after a reinstall). */
  recover(words: string[], newPasscode: string): Promise<boolean>;
  /** Clears the key from memory and deletes every decrypted copy. */
  lock(): void;
  /** Vault contents, newest first (needs unlocked). */
  list(): Promise<VaultItem[]>;
  /**
   * Encrypts files into the vault and deletes the originals (a task; poll with Archives.getTask).
   * Returns the task id.
   */
  startImport(paths: string[]): string;
  /** Decrypts files back to `folder` (or each file's original folder when '') and removes them from the vault. Task id. */
  startExport(ids: string[], folder: string): string;
  /** Decrypts one file to the app cache for viewing or sharing; '' on failure. Wiped on lock. */
  openCopy(id: string): Promise<string>;
  /** Deletes files from the vault for good; resolves with how many were removed. */
  remove(ids: string[]): Promise<number>;
  changePasscode(oldPasscode: string, newPasscode: string): Promise<UnlockResult>;
  /** Turns fingerprint unlock on (shows the prompt; needs unlocked) or off. */
  setBiometric(enabled: boolean): Promise<boolean>;
  /** The recovery phrase again (needs unlocked). */
  recoveryPhrase(): Promise<string[]>;
  /** Blocks screenshots and hides Pandora's preview in Recents (FLAG_SECURE). */
  setSecureWindow(secure: boolean): void;
  /** Checks a passcode for the app lock without unlocking the vault. */
  verifyPasscode(passcode: string): Promise<UnlockResult>;
  /** Fingerprint check for the app lock (doesn't unlock the vault); true when it passed. */
  authenticate(title: string): Promise<boolean>;
}
