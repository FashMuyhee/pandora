import * as Haptics from 'expo-haptics';
import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { BackHandler } from 'react-native';

import { useSelection } from '@/lib/useSelection';

import type { CategoryItem } from '../types';

/**
 * Multi-select on a category screen, keyed by file path (files come from many folders).
 * Long-press starts selecting with a haptic tick; then taps and long-presses toggle. Hardware
 * back or leaving the screen exits.
 *
 * @param items - Items on screen, after filters (what "Select all" selects).
 * @returns `selecting`, `selected` (paths), `chosen` items, `allSelected`, `toggle(path)`,
 *   `longPress(path)`, `toggleAll()` and `exit()`.
 */
export function useCategorySelection(items: CategoryItem[]) {
  const available = useMemo(() => new Set(items.map((i) => i.path)), [items]);
  const { selecting, selected, start, toggle, selectAll, exit } = useSelection(available);

  useFocusEffect(
    useCallback(() => {
      if (!selecting) return;
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        exit();
        return true;
      });
      return () => sub.remove();
    }, [selecting, exit]),
  );
  useFocusEffect(useCallback(() => exit, [exit]));

  const chosen = useMemo(() => items.filter((i) => selected.has(i.path)), [items, selected]);
  const allSelected = items.length > 0 && chosen.length === items.length;

  const longPress = useCallback(
    (path: string) => {
      if (selecting) {
        Haptics.selectionAsync();
        toggle(path);
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        start(path);
      }
    },
    [selecting, start, toggle],
  );

  const toggleAll = useCallback(() => selectAll(allSelected ? [] : items.map((i) => i.path)), [selectAll, allSelected, items]);

  return { selecting, selected, chosen, allSelected, toggle, longPress, toggleAll, exit };
}
