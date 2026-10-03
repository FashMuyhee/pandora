import { useCallback, useState } from 'react';

import { PASSCODE_LENGTH } from '../constants';

/**
 * Digits typed on a passcode keypad.
 *
 * @param length - Digits in a full code (default 6).
 * @returns `code`; `press(digit)`, which returns the code after the press (check it for a full
 *   code); `del()`; `clear()`.
 */
export function usePasscodeEntry(length = PASSCODE_LENGTH) {
  const [code, setCode] = useState('');

  const press = useCallback(
    (digit: string): string => {
      if (code.length >= length) return code;
      const next = code + digit;
      setCode(next);
      return next;
    },
    [code, length],
  );
  const del = useCallback(() => setCode((c) => c.slice(0, -1)), []);
  const clear = useCallback(() => setCode(''), []);

  return { code, press, del, clear };
}
