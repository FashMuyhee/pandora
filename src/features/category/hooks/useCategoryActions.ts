import * as Haptics from 'expo-haptics';
import { getPandoraCore, type FileEntry, type TransferMode } from 'pandora-core';
import { useMemo, useState, type RefObject } from 'react';

import type { SheetHandle } from '@/components/sheet/Sheet';
import type { CompressSource } from '@/features/archives/hooks/useCompressForm';
import { isBrowsableArchive } from '@/features/archives/utils/archiveTree';
import { SELECTION_BAR_ACTIONS } from '@/features/browse/constants';
import type { DetailsAction, DetailsTarget, PathOf } from '@/features/browse/types';
import { resolveAction, type ActiveActions, type FileActionHandlers } from '@/features/browse/utils/fileActions';
import { usePins } from '@/features/pins/hooks/usePins';
import type { Clipboard } from '@/features/transfer/types';
import { moveToVault } from '@/features/vault/services/moveToVault';
import { openWithOtherApp, shareManyWithOtherApps, shareWithOtherApp } from '@/features/viewer/services/openFile';
import { dirname } from '@/lib/files';
import { openFolder } from '@/lib/navigation';

import type { CategoryItem } from '../types';

/** Sheets the actions open. */
export interface CategoryActionSheets {
  actionsSheet: RefObject<SheetHandle | null>;
  deleteSheet: RefObject<SheetHandle | null>;
  destSheet: RefObject<SheetHandle | null>;
  renameSheet: RefObject<SheetHandle | null>;
  tagsSheet: RefObject<SheetHandle | null>;
}

/** Inputs for `useCategoryActions`. */
export interface CategoryActionsInput {
  /** Selected items. */
  chosen: CategoryItem[];
  sheets: CategoryActionSheets;
  /** Opens the details sheet. */
  showDetails: (target: DetailsTarget, actions?: DetailsAction[]) => void;
  /** Opens the Compress / Extract sheets. */
  archives: { compress: (items: CompressSource[], folder: string) => void; extract: (path: string) => void };
}

/** Folder the items share, or "" when they come from several. */
const commonFolder = (items: CategoryItem[]) => {
  const first = items[0]?.hit.parentPath ?? '';
  return items.every((i) => i.hit.parentPath === first) ? first : '';
};

/**
 * What the selection bar and Actions sheet do on a category screen: copy / move (destination
 * picker), share, delete, rename (one file), pin, open with, compress / extract and details. Operation sheets act
 * on a snapshot taken when they open, so it survives leaving selection.
 *
 * @param input - Selection, sheet refs and the details opener.
 * @returns `barActions`, `sheetEntries`, `sheetHandlers`, `sheetActive`, `pathOf` (entry → path
 *   for selected and target files), `targets` (snapshot), `targetEntries`, `draft` (for the
 *   destination picker) and `renameNames` (names in the renamed file's folder).
 */
export function useCategoryActions({ chosen, sheets, showDetails, archives }: CategoryActionsInput) {
  const [targets, setTargets] = useState<CategoryItem[]>([]);
  const [draftMode, setDraftMode] = useState<TransferMode>('copy');
  const [renameNames, setRenameNames] = useState<ReadonlySet<string>>(() => new Set());
  const { isPinned, toggle: togglePin } = usePins();

  const pathOf: PathOf = useMemo(() => {
    const paths = new Map<FileEntry, string>();
    for (const i of [...chosen, ...targets]) paths.set(i.hit.entry, i.path);
    return (e: FileEntry) => paths.get(e) ?? '';
  }, [chosen, targets]);

  const openSheet = (sheet: RefObject<SheetHandle | null>) => {
    setTargets(chosen);
    sheet.current?.present();
  };
  const openPicker = (mode: TransferMode) => {
    setDraftMode(mode);
    openSheet(sheets.destSheet);
  };
  // Rename checks names against the file's own folder, which isn't on screen, so list it first.
  const openRename = async (item: CategoryItem) => {
    const listed = await getPandoraCore().listDirectory(item.hit.parentPath, { includeHidden: true });
    setRenameNames(new Set(listed.entries.map((e) => e.name)));
    setTargets([item]);
    sheets.renameSheet.current?.present();
  };

  const draft: Clipboard | null =
    targets.length > 0 ? { mode: draftMode, fromFolder: commonFolder(targets), items: targets.map((i) => ({ entry: i.hit.entry, path: i.path })) } : null;

  const single = chosen.length === 1 ? chosen[0]! : null;
  const any = chosen.length > 0;
  const sheetActive: ActiveActions = new Set(single && isPinned(single.path) ? ['pin'] : []);
  const transfer: FileActionHandlers = any ? { copy: () => openPicker('copy'), move: () => openPicker('move') } : {};
  const remove = any ? () => openSheet(sheets.deleteSheet) : undefined;
  const share = single ? () => shareWithOtherApp(single.path) : any ? () => shareManyWithOtherApps(chosen.map((i) => i.path)) : undefined;

  const sheetHandlers: FileActionHandlers = {
    ...transfer,
    share,
    delete: remove,
    rename: single ? () => void openRename(single) : undefined,
    openWith: single ? () => openWithOtherApp(single.path) : undefined,
    tag: any ? () => openSheet(sheets.tagsSheet) : undefined,
    vault: any ? () => moveToVault(chosen.map((i) => i.path)) : undefined,
    // Files from several folders are packed into the first one's folder.
    compress: any ? () => archives.compress(chosen.map((i) => ({ entry: i.hit.entry, path: i.path })), commonFolder(chosen) || chosen[0]!.hit.parentPath) : undefined,
    extract: single && isBrowsableArchive(single.hit.entry.name) ? () => archives.extract(single.path) : undefined,
    pin: single
      ? () => {
          const pinned = togglePin({ path: single.path, folder: false });
          Haptics.impactAsync(pinned ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light);
        }
      : undefined,
    details: single
      ? () =>
          showDetails({ entry: single.hit.entry, path: single.path }, [
            { label: 'Show in folder', icon: 'folder', onPress: () => openFolder(dirname(single.path)) },
          ])
      : undefined,
  };
  const barHandlers: FileActionHandlers = { ...transfer, share, delete: remove, more: any ? () => sheets.actionsSheet.current?.present() : undefined };

  return {
    barActions: SELECTION_BAR_ACTIONS.map((key) => resolveAction(key, barHandlers)),
    sheetEntries: chosen.map((i) => i.hit.entry),
    sheetHandlers,
    sheetActive,
    pathOf,
    targets,
    targetEntries: targets.map((i) => i.hit.entry),
    draft,
    renameNames,
  };
}
