import { useCallback, useState, type RefObject } from 'react';

import type { SheetHandle } from '@/components/sheet/Sheet';

import type { Details, DetailsAction, DetailsTarget } from '../types';

/**
 * State for the details sheet: what it describes and which actions it offers.
 *
 * @param ref - Ref attached to the `<EntryInfoSheet>`; presented by `show`.
 * @returns The current `details` (null until first shown) and `show(target, actions?)`,
 *   which sets the subject and presents the sheet.
 */
export function useDetailsSheet(ref: RefObject<SheetHandle | null>) {
  const [details, setDetails] = useState<Details | null>(null);
  const show = useCallback((target: DetailsTarget, actions: DetailsAction[] = []) => {
    setDetails({ target, actions });
    ref.current?.present();
  }, [ref]);
  return { details, show };
}
