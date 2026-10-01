import { useCallback, useState } from 'react';
import { useWindowDimensions } from 'react-native';

import { DOCK, LEFT_ALIGNED_TAB } from './constants';

/** A tab as far as layout is concerned. */
export interface DockTab {
  /** Route name; matches the TabTrigger name. */
  name: string;
  label: string;
}

/**
 * Computes every width and offset in the dock from measured label widths, so the active pill,
 * the items and the dock itself can spring together and stay centred while a label expands.
 *
 * @param tabs - Tabs in display order.
 * @returns Layout numbers (`pillX`, `pillW`, `dockW`, `shiftX`), `ready` once every label is
 *   measured, plus `widthOf`, `setFocused` and `onLabelMeasured` for the children.
 */
export function useDockLayout(tabs: DockTab[]) {
  const { width: screenWidth } = useWindowDimensions();
  const [labelWidths, setLabelWidths] = useState<Record<string, number>>({});
  const [focused, setFocused] = useState<string>(tabs[0]?.name ?? '');

  const widthOf = useCallback(
    (name: string) => (name === focused ? DOCK.pad + DOCK.icon + DOCK.labelGap + (labelWidths[name] ?? 0) + DOCK.pad : DOCK.item),
    [focused, labelWidths],
  );

  const onLabelMeasured = useCallback((name: string, width: number) => {
    const w = Math.ceil(width);
    setLabelWidths((prev) => (prev[name] === w ? prev : { ...prev, [name]: w }));
  }, []);

  const index = Math.max(tabs.findIndex((t) => t.name === focused), 0);
  const pillX = tabs.slice(0, index).reduce((x, t) => x + widthOf(t.name) + DOCK.gap, 0);
  const pillW = widthOf(focused);
  const dockW = tabs.reduce((w, t) => w + widthOf(t.name), 0) + DOCK.gap * (tabs.length - 1) + DOCK.inset * 2;
  const shiftX = focused === LEFT_ALIGNED_TAB ? DOCK.edge - (screenWidth - dockW) / 2 : 0;
  const ready = tabs.every((t) => labelWidths[t.name] !== undefined);

  return { pillX, pillW, dockW, shiftX, ready, widthOf, setFocused, onLabelMeasured };
}
