import { useCallback, useMemo, useRef, useState } from 'react';

import type { SheetHandle } from '@/components/sheet/Sheet';
import { primaryRoot } from '@/features/access/utils/volumes';
import type { CollectionKind } from '@/lib/navigation';

import { COLLECTIONS } from '../constants';
import { useAddedDates } from '@/features/browse/hooks/useAddedDates';

import { buildCategoryRows, filterItems, sortItems } from '../utils/categoryRows';
import { countSources, toItems } from '../utils/sources';

import { useCategoryOperations } from './useCategoryOperations';
import { useCollectionFiles } from './useCollectionFiles';
import { useCategoryView } from './useCategoryView';

/**
 * State for a collection screen: the listing, the location / type chip, saved view options, and the rows
 * and totals that follow from them.
 *
 * @param kind - Collection to list.
 * @param tag - Tag id, for `tagged`.
 * @returns
 * - `listing`: raw result from the core (null while loading).
 * - `rows`: sorted, filtered and grouped rows.
 * - `sources`: location chips with counts; `source` / `setSource`: the selected one (null = all).
 * - `shown`: files and bytes after filters.
 * - `view`, `setView`, `flipOrder`: view options.
 * - `operations`: long-press selection and file actions (see `useCategoryOperations`).
 * - Sheet refs as top-level fields: `viewSheet` and the operation sheets (`actionsSheet`, …).
 */
export function useCategoryScreen(kind: CollectionKind, tag?: string) {
  const { listing, reload } = useCollectionFiles(kind, tag);
  const { view, setView, update } = useCategoryView(kind);
  const [source, setSource] = useState<string | null>(null);
  const viewSheet = useRef<SheetHandle>(null);

  const items = useMemo(() => toItems(listing?.hits ?? [], primaryRoot(), COLLECTIONS[kind].chips), [listing, kind]);
  // Chips count what the hidden toggle leaves, so every chip's number matches its list.
  const visible = useMemo(() => filterItems(items, view.showHidden, null), [items, view.showHidden]);
  const sources = useMemo(() => countSources(visible), [visible]);
  // A chip that no longer exists (e.g. hidden files turned off) falls back to All.
  const active = source && sources.some((s) => s.source === source) ? source : null;

  const filtered = useMemo(() => (active ? visible.filter((i) => i.source === active) : visible), [visible, active]);
  const { sort, order } = view;
  const createdPaths = useMemo(() => (sort === 'created' ? filtered.map((i) => i.path) : null), [sort, filtered]);
  const created = useAddedDates(createdPaths);
  const sorted = useMemo(() => sortItems(filtered, { sort, order }, created), [filtered, sort, order, created]);
  const rows = useMemo(() => buildCategoryRows(sorted, view.group), [sorted, view.group]);
  const shown = useMemo(() => ({ files: filtered.length, bytes: filtered.reduce((n, i) => n + i.hit.entry.size, 0) }), [filtered]);

  const { actionsSheet, deleteSheet, destSheet, renameSheet, batchSheet, infoSheet, conflictSheet, compressSheet, extractSheet, pickSheet, tagsSheet, ...operations } =
    useCategoryOperations(sorted, reload);
  const flipOrder = useCallback(() => update({ order: order === 'a' ? 'b' : 'a' }), [update, order]);

  return { listing, rows, sources, source: active, setSource, shown, view, setView, flipOrder, operations,
    viewSheet,
    actionsSheet,
    deleteSheet,
    destSheet,
    renameSheet,
    batchSheet,
    infoSheet,
    conflictSheet,
    compressSheet,
    extractSheet,
    pickSheet,
    tagsSheet,
  };
}
