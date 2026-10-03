import * as Haptics from 'expo-haptics';
import type { UnlockResult, VaultStatus } from 'pandora-core';
import { useCallback, useEffect, useState } from 'react';

import { PASSCODE_LENGTH } from '../constants';
import { attemptMessage, formatWait } from '../utils/lockMessages';
import { usePasscodeEntry } from './usePasscodeEntry';

/** What a lock screen unlocks and how. */
export interface LockScreenConfig {
  /** Fingerprint unlock is set up. */
  biometric: boolean;
  /** Shows the fingerprint prompt; true once it passed. */
  tryBiometric: () => Promise<boolean>;
  /** Checks a full passcode. */
  tryPasscode: (code: string) => Promise<UnlockResult>;
  /** Reads attempts and the block deadline after a try. */
  readStatus: () => VaultStatus;
  /** Called once unlocked. */
  onUnlocked: () => void;
}

/**
 * State of a fingerprint / passcode lock screen: which method shows, the passcode being typed,
 * wrong-try messages and the countdown while entry is paused. The fingerprint prompt opens by
 * itself when the screen appears.
 *
 * @param config - Unlock callbacks.
 * @returns Mode, entry, messages and actions for `LockScreen`.
 */
export function useLockScreen({ biometric, tryBiometric, tryPasscode, readStatus, onUnlocked }: LockScreenConfig) {
  const [mode, setMode] = useState<'fp' | 'pin'>(biometric ? 'fp' : 'pin');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [lockedUntil, setLockedUntil] = useState(() => readStatus().lockedUntilMs);
  const [now, setNow] = useState(() => Date.now());
  const entry = usePasscodeEntry();
  const blocked = lockedUntil > now;

  // Ticks the "Try again in" countdown while entry is paused.
  useEffect(() => {
    if (!blocked) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [blocked]);

  const submit = async (code: string) => {
    setBusy(true);
    const result = await tryPasscode(code);
    setBusy(false);
    entry.clear();
    if (result === 'ok') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onUnlocked();
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    const status = readStatus();
    setLockedUntil(status.lockedUntilMs);
    setNow(Date.now());
    setError(true);
    setMessage(result === 'blocked' ? null : attemptMessage(result, status.failedAttempts));
  };

  const fingerprint = useCallback(async () => {
    if (await tryBiometric()) onUnlocked();
    else {
      // Cancelled or "Use passcode": fall back to the keypad.
      setMessage(null);
      setMode('pin');
    }
  }, [tryBiometric, onUnlocked]);

  // The prompt opens by itself when the screen appears.
  useEffect(() => {
    if (biometric) void Promise.resolve().then(fingerprint);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const press = (digit: string) => {
    setError(false);
    const code = entry.press(digit);
    if (code.length === PASSCODE_LENGTH) void submit(code);
  };

  return {
    mode,
    usePin: () => setMode('pin'),
    useFingerprint: biometric ? fingerprint : undefined,
    code: entry.code,
    press,
    del: entry.del,
    busy,
    error,
    blocked,
    message: blocked ? `Too many tries. Try again in ${formatWait(lockedUntil - now)}` : message,
  };
}
