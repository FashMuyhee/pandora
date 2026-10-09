import { useCallback, useState } from 'react';

import type { ViewOptions } from '../types';
import { loadViewOptions, rowOrderSignature, saveViewOptions } from '../utils/viewOptions';

/**
 * View options for one folder, loaded once and saved on every change.
 *
 * @param location - Folder path or picker URI (the persistence key).
 * @returns
 * - `options`: current view.
 * - `perFolder`: true when the view is saved for this folder only.
 * - `apply(next, onlyHere)`: replace the view and choose where it is saved.
 * - `update(patch)`: change some fields, keeping the current save scope.
 * - `orderKey`: changes whenever the rows or their order change (see `rowOrderSignature`).
 */
export function useViewOptions(location: string) {
  const [{ options, perFolder }, setView] = useState(() => loadViewOptions(location));

  const apply = useCallback(
    (next: ViewOptions, onlyHere: boolean) => {
      saveViewOptions(location, next, onlyHere);
      setView({ options: next, perFolder: onlyHere });
    },
    [location],
  );

  const update = useCallback((patch: Partial<ViewOptions>) => apply({ ...options, ...patch }, perFolder), [apply, options, perFolder]);

  return { options, perFolder, apply, update, orderKey: rowOrderSignature(options) };
}
