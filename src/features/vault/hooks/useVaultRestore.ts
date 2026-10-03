import { getVault } from 'pandora-core';
import { useState } from 'react';

import { PASSCODE_LENGTH } from '@/features/security/constants';
import { usePasscodeEntry } from '@/features/security/hooks/usePasscodeEntry';

import { goBack } from '@/lib/navigation';

import { PHRASE_LENGTH } from '../constants';
import { refreshVault } from '../services/vaultSession';
import { parsePhrase } from '../utils/phrase';
import { useSecureScreen } from './useSecureScreen';

/** Why the phrase is needed: keys missing on this phone (reinstall, new phone) or a forgotten passcode. */
export type RestoreReason = 'missing' | 'forgot';

/**
 * Opening the vault with its recovery phrase: the 24 words, then a new passcode. After a
 * forgotten passcode the screen closes back to the (now open) vault.
 *
 * @param reason - Why the phrase is needed.
 * @returns The phrase field, the passcode step and `restore()`.
 */
export function useVaultRestore(reason: RestoreReason) {
  useSecureScreen();
  const [text, setText] = useState('');
  const [step, setStep] = useState<'phrase' | 'passcode'>('phrase');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const entry = usePasscodeEntry();
  const words = parsePhrase(text);

  const restore = async () => {
    setBusy(true);
    setError(null);
    const ok = await getVault()
      .recover(words, entry.code)
      .catch(() => false);
    setBusy(false);
    if (ok) {
      refreshVault();
      if (reason === 'forgot') goBack();
      return;
    }
    entry.clear();
    setStep('phrase');
    setError("Those words don't open this vault. Check each word and its order.");
  };

  const phraseReady = words.length === PHRASE_LENGTH;
  return {
    text,
    setText: (t: string) => {
      setText(t);
      setError(null);
    },
    count: words.length,
    step,
    entry,
    busy,
    error,
    next: () => setStep('passcode'),
    back: () => setStep('phrase'),
    canNext: phraseReady,
    canRestore: entry.code.length === PASSCODE_LENGTH && !busy,
    restore,
  };
}
