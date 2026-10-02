import type { ArchiveTask } from 'pandora-core';
import { useCallback, useRef, useState } from 'react';

import type { SheetHandle } from '@/components/sheet/Sheet';
import { displayPath } from '@/features/access/utils/volumes';
import type { Clipboard } from '@/features/transfer/types';
import { basename, dirname } from '@/lib/files';

import { taskErrorMessage } from '../utils/archiveLabels';
import type { CompressSource } from './useCompressForm';

/** Inputs for `useArchiveSheets`. */
export interface ArchiveSheetsInput {
  /** Shows a status toast. */
  showToast: (message: string) => void;
  /** Called after an archive was made or extracted (re-list the folder). */
  onChanged?: () => void;
}

/**
 * Compress and Extract for a screen: what each sheet acts on, opening them, the destination
 * picker behind "Choose folder…", and a toast when a task ends.
 *
 * @param input - Toast and change callbacks.
 * @returns `compress(sources, folder)`, `extract(path, picked?)`, sheet refs (`compressSheet`,
 *   `extractSheet`, `pickSheet`) and `state` for `<ArchiveSheets>`.
 */
export function useArchiveSheets({ showToast, onChanged }: ArchiveSheetsInput) {
  const compressSheet = useRef<SheetHandle>(null);
  const extractSheet = useRef<SheetHandle>(null);
  const pickSheet = useRef<SheetHandle>(null);
  const [sources, setSources] = useState<CompressSource[]>([]);
  const [folder, setFolder] = useState('');
  const [archive, setArchive] = useState<string | null>(null);
  const [picked, setPicked] = useState<readonly string[]>([]);
  const [pickDraft, setPickDraft] = useState<Clipboard | null>(null);
  const onPicked = useRef<(folder: string) => void>(() => {});

  const compress = useCallback((items: CompressSource[], into: string) => {
    setSources(items);
    setFolder(into);
    compressSheet.current?.present();
  }, []);

  const extract = useCallback((path: string, entries: readonly string[] = []) => {
    setArchive(path);
    setPicked(entries);
    extractSheet.current?.present();
  }, []);

  const chooseFolder = useCallback(
    (choose: (folder: string) => void) => {
      if (!archive) return;
      onPicked.current = choose;
      // The picker opens on the archive's folder; copy mode never blocks a folder as "already here".
      setPickDraft({
        mode: 'copy',
        fromFolder: dirname(archive),
        items: [{ path: archive, entry: { name: basename(archive), kind: 'file', size: 0, modifiedMs: 0, hidden: false, isSymlink: false, childCount: -1 } }],
      });
      // Let the extract sheet finish closing before the picker opens.
      setTimeout(() => pickSheet.current?.present(), 350);
    },
    [archive],
  );

  const onCompressed = useCallback(
    (task: ArchiveTask) => {
      if (task.state === 'done') {
        showToast(`Saved ${basename(task.outputPath)}`);
        onChanged?.();
      } else if (task.state === 'failed') showToast(taskErrorMessage(task));
    },
    [showToast, onChanged],
  );

  const onExtracted = useCallback(
    (task: ArchiveTask) => {
      if (task.state === 'done') {
        const skipped = task.skipped > 0 ? ` · ${task.skipped} skipped` : '';
        showToast(`Extracted to ${displayPath(task.outputPath)}${skipped}`);
        onChanged?.();
      } else if (task.state === 'failed') showToast(taskErrorMessage(task));
    },
    [showToast, onChanged],
  );

  return {
    compress,
    extract,
    compressSheet,
    extractSheet,
    pickSheet,
    state: {
      sources,
      folder,
      archive,
      picked,
      pickDraft,
      chooseFolder,
      onPicked: (dest: string) => setTimeout(() => onPicked.current(dest), 350),
      onCompressed,
      onExtracted,
    },
  };
}
