import { useSyncExternalStore } from 'react';

import { subscribeTags, tagColors } from '../services/tagStore';

const NONE: string[] = [];

/**
 * Colours of the tags on a file, for the dot in list rows.
 *
 * @param path - Absolute path, or undefined (picker folders have none).
 * @returns Colours (empty when untagged).
 */
export function useTagColors(path: string | undefined): string[] {
  return useSyncExternalStore(subscribeTags, () => (path ? (tagColors().get(path) ?? NONE) : NONE));
}
