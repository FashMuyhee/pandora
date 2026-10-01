import { useCallback, useState } from 'react';

import type { ViewOptions } from '../types';

/**
 * Editable copy of the view options for the View options sheet. Edits stay a draft until
 * applied; `reset` re-syncs from the saved view each time the sheet opens.
 *
 * @param options - The saved view.
 * @param perFolder - Whether the saved view is folder-specific.
 * @returns `draft`, `set(patch)`, `onlyHere` / `setOnlyHere` (save scope) and `reset()`.
 */
export function useViewDraft(options: ViewOptions, perFolder: boolean) {
  const [draft, setDraft] = useState(options);
  const [onlyHere, setOnlyHere] = useState(perFolder);
  const set = useCallback((patch: Partial<ViewOptions>) => setDraft((d) => ({ ...d, ...patch })), []);
  const reset = () => {
    setDraft(options);
    setOnlyHere(perFolder);
  };
  return { draft, set, onlyHere, setOnlyHere, reset };
}
