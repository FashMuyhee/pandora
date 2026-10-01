import { useCallback, useEffect, useRef, useState } from 'react';

/** How long a toast stays up, in ms. */
const TOAST_MS = 3200;

/**
 * Transient status message ("Renamed to IMG_0042.jpg").
 *
 * @returns `message` (null when hidden) and `show(text)`, which replaces any current toast and
 *   hides it after a few seconds.
 */
export function useToast() {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback((text: string) => {
    if (timer.current) clearTimeout(timer.current);
    setMessage(text);
    timer.current = setTimeout(() => setMessage(null), TOAST_MS);
  }, []);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  return { message, show };
}
