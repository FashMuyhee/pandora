import type { ArchiveInfo } from 'pandora-core';
import { useCallback, useState } from 'react';

import { inspectArchive } from '../services/archiveTasks';

/**
 * The Archive password sheet's form: the password, "remember", checking it against the archive
 * and counting wrong attempts.
 *
 * @param path - Archive path.
 * @param onUnlocked - Called with the readable listing, the password and the remember choice.
 * @returns `password` / `setPassword`, `remember` / `toggleRemember`, `checking`, `attempts`
 *   (wrong tries so far), `wrong` (last try failed), `submit()` and `reset()`.
 */
export function useArchivePassword(path: string, onUnlocked: (info: ArchiveInfo, password: string, remember: boolean) => void) {
  const [password, setPasswordValue] = useState('');
  const [remember, setRemember] = useState(true);
  const [checking, setChecking] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [wrong, setWrong] = useState(false);

  const setPassword = useCallback((value: string) => {
    setPasswordValue(value);
    setWrong(false);
  }, []);

  const submit = useCallback(async () => {
    if (!password || checking) return;
    setChecking(true);
    const info = await inspectArchive(path, password);
    setChecking(false);
    if (info.status === 'ok') onUnlocked(info, password, remember);
    else {
      setWrong(true);
      setAttempts((n) => n + 1);
    }
  }, [password, checking, path, remember, onUnlocked]);

  const reset = useCallback(() => {
    setPasswordValue('');
    setWrong(false);
    setChecking(false);
  }, []);

  return { password, setPassword, remember, toggleRemember: () => setRemember((r) => !r), checking, attempts, wrong, submit, reset };
}
