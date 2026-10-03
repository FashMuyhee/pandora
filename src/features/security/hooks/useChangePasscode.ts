import * as Haptics from 'expo-haptics';
import { getVault } from 'pandora-core';
import { useState } from 'react';

import { refreshVault } from '@/features/vault/services/vaultSession';
import { goBack } from '@/lib/navigation';

import { PASSCODE_LENGTH } from '../constants';
import { attemptMessage } from '../utils/lockMessages';
import { usePasscodeEntry } from './usePasscodeEntry';

type Step = 'current' | 'new' | 'confirm';

const PROMPTS: Record<Step, string> = {
  current: 'Enter your current passcode',
  new: 'Choose a new 6-digit passcode',
  confirm: 'Enter the new passcode again',
};

/**
 * Changing the vault passcode: current, new, then the new one again.
 *
 * @returns Step, prompt or error, and keypad handlers.
 */
export function useChangePasscode() {
  const [step, setStep] = useState<Step>('current');
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const entry = usePasscodeEntry();

  const advance = async (code: string) => {
    entry.clear();
    setError(null);
    if (step === 'current') {
      setCurrent(code);
      setStep('new');
    } else if (step === 'new') {
      setNext(code);
      setStep('confirm');
    } else if (code !== next) {
      setError("Those didn't match. Choose the new passcode again.");
      setStep('new');
    } else {
      setBusy(true);
      const result = await getVault()
        .changePasscode(current, next)
        .catch(() => 'failed' as const);
      setBusy(false);
      refreshVault();
      if (result === 'ok') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        goBack();
        return;
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setError(result === 'blocked' ? 'Too many tries. Wait a moment and try again.' : attemptMessage(result, getVault().status().failedAttempts));
      setStep('current');
    }
  };

  return {
    step,
    prompt: error ?? PROMPTS[step],
    error: !!error,
    code: entry.code,
    press: (digit: string) => {
      const code = entry.press(digit);
      if (code.length === PASSCODE_LENGTH) void advance(code);
    },
    del: entry.del,
    busy,
  };
}
