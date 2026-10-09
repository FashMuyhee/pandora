import { useCallback, useRef, type RefObject } from 'react';

import type { SheetHandle } from './Sheet';

/**
 * Runs a sheet's action only after the sheet has finished closing (and unmounted), so the action
 * can safely present another sheet or navigate.
 *
 * @param ref - The sheet's handle.
 * @returns `run(fn)`: dismiss, then call `fn`. `onDidDismiss`: pass to the `<Sheet>`.
 */
export function useDeferredSheetAction(ref: RefObject<SheetHandle | null>) {
  const pending = useRef<(() => void) | null>(null);

  const run = useCallback(
    (fn: () => void) => {
      pending.current = fn;
      ref.current?.dismiss();
    },
    [ref],
  );

  const onDidDismiss = useCallback(() => {
    const next = pending.current;
    pending.current = null;
    if (!next) return;
    // `<Sheet>` unmounts its TrueSheet in this same dismiss callback. Running the action a frame
    // later keeps a chained sheet (More → Add tag) from mounting and auto-presenting in the
    // commit that tears the closed one down, so the two native sheets never overlap.
    requestAnimationFrame(next);
  }, []);

  return { run, onDidDismiss };
}
