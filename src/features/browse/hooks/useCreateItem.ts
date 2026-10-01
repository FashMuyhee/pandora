import { useCallback, useState, type RefObject } from 'react';

import type { SheetHandle } from '@/components/sheet/Sheet';

import type { NewKind } from '../types';

/**
 * State for creating items: the FAB menu and the New item sheet.
 *
 * @param ref - Ref attached to the `<NewItemSheet>`; presented by `start`.
 * @returns `kind` / `setKind` (folder or file), `menuOpen`, `toggleMenu()`, and `start(kind)`
 *   which closes the menu and opens the sheet.
 */
export function useCreateItem(ref: RefObject<SheetHandle | null>) {
  const [kind, setKind] = useState<NewKind>('folder');
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleMenu = useCallback(() => setMenuOpen((open) => !open), []);
  const start = useCallback((next: NewKind) => {
    setMenuOpen(false);
    setKind(next);
    ref.current?.present();
  }, [ref]);

  return { kind, setKind, menuOpen, toggleMenu, start };
}
