import { useFocusEffect } from 'expo-router';
import type { ArchiveInfo } from 'pandora-core';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler } from 'react-native';

import { useToast } from '@/components/feedback/useToast';
import { basename } from '@/lib/files';

import { inspectArchive, rememberedPassword, rememberPassword } from '../services/archiveTasks';
import type { ArchiveNode } from '../types';
import { archiveSummary, formatChip } from '../utils/archiveLabels';
import { buildArchiveTree, folderTotals, selectionTotals } from '../utils/archiveTree';
import { useArchiveSheets } from './useArchiveSheets';

/**
 * The archive browser (ArchiveBrowser artboard): reads the archive (asking for a password when
 * it is locked), walks its folders, selects entries and hands them to the Extract sheet.
 *
 * @param path - Archive path.
 * @returns `info` (null while reading), `locked`, `unlocked(info, password, remember)` (after the
 *   password sheet),
 *   `dir` / `crumbs` / `openFolder` / `goTo`, `rows`, `title` / `summary` / `chip`, selection
 *   (`selected`, `toggle`, `toggleAll`, `allSelected`, `selectedSize`), `extractAll()`,
 *   `extractSelected()`, `archives` (sheet state) and `toast`.
 */
export function useArchiveBrowser(path: string) {
  const [info, setInfo] = useState<ArchiveInfo | null>(null);
  // Unlocked without "Remember": the password is kept only while this screen is open.
  const forget = useRef(false);
  const [dir, setDir] = useState('');
  const [selected, setSelected] = useState<ReadonlySet<string>>(() => new Set());
  const toast = useToast();
  const archives = useArchiveSheets({ showToast: toast.show, onChanged: () => setSelected(new Set()) });

  useEffect(() => {
    let alive = true;
    void inspectArchive(path, rememberedPassword(path)).then((r) => alive && setInfo(r));
    return () => {
      alive = false;
      if (forget.current) rememberPassword(path, '');
    };
  }, [path]);

  const tree = useMemo(() => buildArchiveTree(info?.status === 'ok' ? info.entries : []), [info]);
  const rows: ArchiveNode[] = useMemo(() => tree.get(dir) ?? [], [tree, dir]);
  const totals = folderTotals(rows);

  // Back walks up inside the archive before leaving it.
  useFocusEffect(
    useCallback(() => {
      if (!dir) return;
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        setDir(dir.includes('/') ? dir.slice(0, dir.lastIndexOf('/')) : '');
        return true;
      });
      return () => sub.remove();
    }, [dir]),
  );

  const toggle = useCallback((p: string) => {
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(p)) next.delete(p);
      else next.add(p);
      return next;
    });
  }, []);
  const allSelected = rows.length > 0 && rows.every((r) => selected.has(r.path));
  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(rows.map((r) => r.path)));

  const crumbs = dir ? dir.split('/').map((name, i, parts) => ({ name, path: parts.slice(0, i + 1).join('/') })) : [];
  const picked = [...selected];

  return {
    info,
    locked: info?.status === 'needsPassword' || info?.status === 'wrongPassword',
    unlocked: (next: ArchiveInfo, pw: string, remember: boolean) => {
      // The Extract sheet reads the password from here.
      rememberPassword(path, pw);
      forget.current = !remember;
      setInfo(next);
    },
    dir,
    crumbs,
    openFolder: setDir,
    rows,
    title: crumbs.at(-1)?.name ?? basename(path),
    summary: info?.status === 'ok' ? archiveSummary(totals.items, totals.size, totals.packedSize) : '',
    chip: info?.status === 'ok' ? formatChip(info) : '',
    selected,
    toggle,
    toggleAll,
    allSelected,
    selectedSize: selectionTotals(info?.entries ?? [], picked),
    extractAll: () => archives.extract(path),
    extractSelected: () => picked.length > 0 && archives.extract(path, picked),
    archives,
    toast: toast.message,
  };
}
