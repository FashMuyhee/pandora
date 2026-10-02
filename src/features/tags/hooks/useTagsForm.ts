import { useCallback, useState, useSyncExternalStore } from 'react';

import { TAG_COLORS } from '../constants';
import { saveTags, subscribeTags, tagData } from '../services/tagStore';
import { coverage, createTag, setTag, tagNameProblem } from '../utils/tags';

/**
 * The Tags sheet (Tags artboard): tap a tag to put it on every chosen item (or take it off), and
 * create tags with a colour. Changes save as they're made.
 *
 * @param paths - Items being tagged.
 * @returns `tags` with their coverage, `toggle(id)`, new-tag `name` / `setName` / `color` /
 *   `setColor` / `problem` / `create()`, `appliedToAll` (tags on every item) and `reset()`.
 */
export function useTagsForm(paths: readonly string[]) {
  const data = useSyncExternalStore(subscribeTags, tagData);
  const [name, setName] = useState('');
  const [color, setColor] = useState(TAG_COLORS[6]!.color);

  const tags = data.tags.map((t) => ({ ...t, ...coverage(data, t.id, paths) }));
  const problem = name ? tagNameProblem(name, data.tags) : null;

  const toggle = useCallback(
    (id: string) => {
      const current = coverage(tagData(), id, paths);
      saveTags(setTag(tagData(), id, paths, current.state !== 'all'));
    },
    [paths],
  );

  const create = useCallback(() => {
    if (tagNameProblem(name, tagData().tags)) return;
    const { data: next, tag } = createTag(tagData(), name, color);
    // A new tag goes straight onto the chosen items.
    saveTags(setTag(next, tag.id, paths, true));
    setName('');
  }, [name, color, paths]);

  return {
    tags,
    toggle,
    name,
    setName,
    color,
    setColor,
    problem,
    create,
    appliedToAll: tags.filter((t) => t.state === 'all').length,
    reset: () => setName(''),
  };
}
