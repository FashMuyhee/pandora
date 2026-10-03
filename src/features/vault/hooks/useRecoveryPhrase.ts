import { getVault } from 'pandora-core';
import { useEffect, useState } from 'react';

import { goBack } from '@/lib/navigation';

import { takeSetupPhrase } from '../services/vaultSession';
import { useSecureScreen } from './useSecureScreen';

/**
 * The recovery phrase screen (VaultRecovery artboard): right after setup it shows the new
 * phrase; from Settings it reads it again from the unlocked vault. Words start hidden.
 *
 * @param setup - Opened from vault setup (needs the "I wrote it down" tick to continue).
 * @param unlocked - The vault is open (needed to read the phrase from Settings).
 * @returns Words, visibility, the copy note and the acknowledgement.
 */
export function useRecoveryPhrase(setup: boolean, unlocked: boolean) {
  useSecureScreen();
  const [words, setWords] = useState<string[]>(() => (setup ? takeSetupPhrase() : []));
  const [hidden, setHidden] = useState(true);
  const [copyTried, setCopyTried] = useState(false);
  const [ack, setAck] = useState(false);

  useEffect(() => {
    if (words.length > 0 || !unlocked) return;
    getVault()
      .recoveryPhrase()
      .then(setWords)
      .catch(() => setWords([]));
  }, [words.length, unlocked]);

  return {
    words,
    hidden,
    reveal: () => setHidden(false),
    toggleHidden: () => setHidden((h) => !h),
    copyTried,
    tryCopy: () => setCopyTried(true),
    note: copyTried
      ? 'Copying is off on purpose. Clipboards and cloud backups can leak it.'
      : 'Screenshots and copying are blocked on this screen. Write the words on paper.',
    ack,
    toggleAck: () => setAck((a) => !a),
    canContinue: !setup || ack,
    done: goBack,
  };
}
