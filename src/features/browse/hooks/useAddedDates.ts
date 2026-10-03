import { useEffect, useState } from 'react';

import { loadAddedDates } from '../services/addedDates';

/**
 * "Date created" for a list of files, looked up only while a screen sorts by it.
 *
 * @param paths - Files to look up, or null when the sort doesn't need them.
 * @returns Path → time in ms (null until loaded).
 */
export function useAddedDates(paths: string[] | null): Map<string, number> | null {
  const [dates, setDates] = useState<{ key: string[]; map: Map<string, number> } | null>(null);

  useEffect(() => {
    if (!paths) return;
    let alive = true;
    void loadAddedDates(paths).then((map) => alive && setDates({ key: paths, map }));
    return () => {
      alive = false;
    };
  }, [paths]);

  return paths && dates?.key === paths ? dates.map : null;
}
