import { useCallback, useEffect, useRef, useState } from 'react';

import type { IconName } from '@/components/ui/Icon';

/** What a snackbar shows and does. */
export interface SnackbarSpec {
  message: string;
  /** Button label, e.g. "Undo". */
  actionLabel: string;
  actionIcon?: IconName;
  /** Runs when the button is tapped (the snackbar hides first). */
  onAction: () => void;
  /** Seconds before it hides; shown as a countdown ring when `countdown` is set. */
  seconds: number;
  /** Draw the draining countdown ring with the seconds left. */
  countdown?: boolean;
  /** Runs when it times out without the action being tapped. */
  onExpire?: () => void;
}

/** A visible snackbar plus a key that changes for every `show`, to restart animations. */
export interface ActiveSnackbar extends SnackbarSpec {
  key: number;
}

/**
 * State for a single snackbar with an action (Undo / Redo / Open Trash).
 *
 * @returns `snackbar` (null when hidden), `show(spec)`, `hide()` and `act()` (runs the action).
 */
export function useSnackbar() {
  const [snackbar, setSnackbar] = useState<ActiveSnackbar | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const counter = useRef(0);
  // The visible spec, read by `act` without side effects inside a state updater.
  const current = useRef<SnackbarSpec | null>(null);

  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  const show = useCallback((spec: SnackbarSpec) => {
    clear();
    counter.current += 1;
    current.current = spec;
    setSnackbar({ ...spec, key: counter.current });
    timer.current = setTimeout(() => {
      current.current = null;
      setSnackbar(null);
      spec.onExpire?.();
    }, spec.seconds * 1000);
  }, []);

  const hide = useCallback(() => {
    clear();
    current.current = null;
    setSnackbar(null);
  }, []);

  const act = useCallback(() => {
    const spec = current.current;
    hide();
    spec?.onAction();
  }, [hide]);

  useEffect(() => clear, []);

  return { snackbar, show, hide, act };
}
