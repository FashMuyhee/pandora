import { useCallback } from 'react';

import { primaryRoot } from '@/features/access/utils/volumes';
import { keys, usePersisted } from '@/lib/store';

import { defaultPins, togglePin } from '../services/pins';
import type { Pin } from '../types';

/**
 * Reactive pin list: re-renders when anything pins, unpins, or a pinned file moves.
 *
 * @param root - Internal storage root, for the default pins (defaults to the primary volume).
 * @returns `pins`: oldest first. `isPinned(path)`. `toggle(pin)`: pins or unpins and returns
 *   whether it is pinned afterwards.
 */
export function usePins(root: string = primaryRoot()) {
  const [stored] = usePersisted<Pin[] | null>(keys.pins, null);
  const pins = stored ?? defaultPins(root);
  const isPinned = useCallback((path: string) => pins.some((p) => p.path === path), [pins]);
  const toggle = useCallback((pin: Pin) => togglePin(pin, root), [root]);
  return { pins, isPinned, toggle };
}
