import { useCallback, useMemo, useState } from 'react';

/**
 * Multi-select state keyed by string ids (entry names in a folder, trash ids, ...).
 *
 * Selection mode starts with the first long-press and stays on (even at zero items, showing
 * "Select items") until `exit()`; names that disappear from the folder drop out automatically.
 *
 * @param available - Ids currently listed (selections outside it are ignored).
 * @returns
 * - `selecting`: selection mode is on.
 * - `selected`: selected names that still exist (stable Set between unrelated renders).
 * - `start(name)`, `toggle(name)`, `exit()`.
 * - `selectAll(names)`: select exactly these (pass the visible names).
 */
export function useSelection(available: ReadonlySet<string>) {
  const [selecting, setSelecting] = useState(false);
  const [raw, setRaw] = useState<ReadonlySet<string>>(() => new Set());

  const selected = useMemo(() => {
    let pruned = false;
    for (const name of raw) if (!available.has(name)) pruned = true;
    return pruned ? new Set([...raw].filter((n) => available.has(n))) : raw;
  }, [raw, available]);

  const start = useCallback((name: string) => {
    setSelecting(true);
    setRaw(new Set([name]));
  }, []);

  const toggle = useCallback((name: string) => {
    setRaw((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  }, []);

  const selectAll = useCallback((names: string[]) => setRaw(new Set(names)), []);

  const exit = useCallback(() => {
    setSelecting(false);
    setRaw(new Set());
  }, []);

  return { selecting, selected, start, toggle, selectAll, exit };
}
