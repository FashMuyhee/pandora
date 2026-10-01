import { getPandoraCore, type FileEntry } from 'pandora-core';
import { useCallback, useMemo, useState } from 'react';

import { notifyFileChanges } from '@/features/storage/services/fileChanges';
import { joinPath } from '@/lib/files';

import { uniqueName } from '../utils/conflicts';
import { ancestorsOf, flattenTree } from '../utils/tree';

/** Lists the subfolders of a folder, A→Z, with item counts. */
async function subfolders(folder: string): Promise<FileEntry[]> {
  const r = await getPandoraCore().listDirectory(folder, { includeHidden: false, countChildren: true, sortKey: 'name', foldersFirst: true });
  return r.entries.filter((e) => e.kind === 'directory');
}

/**
 * State for the destination picker's folder tree (DestinationPicker artboard). Children load
 * lazily the first time a folder is expanded.
 *
 * @returns `root` / `setRoot(volume)`, visible `rows`, `selected` / `select(path)`,
 *   `toggle(path)`, `openTo(path)` (reveal a folder, e.g. a recent destination),
 *   `createFolder()` (adds "New folder" inside the selection and selects it) and `reset()`.
 */
export function useFolderTree() {
  const [root, setRootState] = useState<string | null>(null);
  const [children, setChildren] = useState<Map<string, FileEntry[]>>(new Map());
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<string | null>(null);

  const load = useCallback(async (folder: string) => {
    const list = await subfolders(folder);
    setChildren((prev) => new Map(prev).set(folder, list));
    return list;
  }, []);

  /** Shows a volume's top-level folders and selects the volume root itself. */
  const setRoot = useCallback(
    (volume: string) => {
      setRootState(volume);
      setExpanded(new Set());
      setSelected(volume);
      void load(volume);
    },
    [load],
  );

  const toggle = (path: string) => {
    const next = new Set(expanded);
    if (next.has(path)) next.delete(path);
    else {
      next.add(path);
      if (!children.has(path)) void load(path);
    }
    setExpanded(next);
  };

  const openTo = async (volume: string, path: string) => {
    setRootState(volume);
    const chain = [volume, ...ancestorsOf(volume, path)];
    await Promise.all(chain.map(load));
    setExpanded(new Set(chain.slice(1)));
    setSelected(path);
  };

  const createFolder = async () => {
    const parent = selected ?? root;
    if (!parent) return;
    const existing = children.get(parent) ?? (await load(parent));
    const name = uniqueName('New folder', new Set(existing.map((e) => e.name)), true);
    const path = joinPath(parent, name);
    if (getPandoraCore().createFolder(path) !== 0) return;
    notifyFileChanges({ added: [path] });
    await load(parent);
    if (parent !== root) setExpanded((prev) => new Set(prev).add(parent));
    setSelected(path);
  };

  /** Forgets the previous session (call when the picker opens). */
  const reset = useCallback(() => {
    setRootState(null);
    setChildren(new Map());
    setExpanded(new Set());
    setSelected(null);
  }, []);

  const rows = useMemo(() => (root ? flattenTree(root, children, expanded) : []), [root, children, expanded]);
  return { root, setRoot, rows, selected, select: setSelected, toggle, openTo, createFolder, reset };
}
