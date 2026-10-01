import * as Haptics from 'expo-haptics';
import { getPandoraCore, type FileEntry } from 'pandora-core';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { Phase } from '@/components/ui/PhaseButton';
import { notifyFileChanges } from '@/features/storage/services/fileChanges';
import { joinPath } from '@/lib/files';

import { buildBatch, insertToken, type BatchOptions } from '../utils/batchPattern';

/** How long the "Renamed" state shows before the sheet closes, in ms. */
const DONE_HOLD_MS = 650;

/** Inputs for `useBatchRenameForm`. */
export interface BatchRenameFormInput {
  /** Entries to rename, in listing order. */
  entries: FileEntry[];
  /** Absolute folder path they live in. */
  folderPath: string;
  /** All names in the folder (the selected ones are excluded from clash checks). */
  existingNames: ReadonlySet<string>;
  /** Pattern the sheet opens with, e.g. "Download-{n:03}". */
  defaultPattern: string;
  /** Called after the batch, with how many were renamed and how many failed. */
  onRenamed: (renamed: number, failed: number) => void;
}

/**
 * Form state for the Batch rename sheet (BatchRename artboard): pattern with tokens, start
 * number, find & replace, a live before → after preview and clash checking. Runs the batch on a
 * background thread through `renameBatch`.
 *
 * @param input - Entries, folder and callbacks.
 * @returns `options` and setters (`setPattern`, `addToken`, `step`, `toggleFind`, `setFind`,
 *   `setReplace`), the preview `items`, `check`, `phase`, `reset()` and `submit()`.
 */
export function useBatchRenameForm({ entries, folderPath, existingNames, defaultPattern, onRenamed }: BatchRenameFormInput) {
  const [options, setOptions] = useState<BatchOptions>({ pattern: defaultPattern, start: 1, findEnabled: false, find: '', replace: '' });
  const [phase, setPhase] = useState<Phase>('idle');
  const doneTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (doneTimer.current) clearTimeout(doneTimer.current);
  }, []);

  const others = useMemo(() => {
    const selected = new Set(entries.map((e) => e.name));
    return new Set([...existingNames].filter((n) => !selected.has(n)));
  }, [entries, existingNames]);
  const { items, check } = useMemo(() => buildBatch(entries, options, others), [entries, options, others]);

  const patch = useCallback((p: Partial<BatchOptions>) => setOptions((o) => ({ ...o, ...p })), []);

  const reset = useCallback(() => {
    if (doneTimer.current) clearTimeout(doneTimer.current);
    setOptions({ pattern: defaultPattern, start: 1, findEnabled: false, find: '', replace: '' });
    setPhase('idle');
  }, [defaultPattern]);

  const submit = async () => {
    if (check.tone !== 'ok' || phase !== 'idle') return;
    const changed = items.filter((it) => it.after !== it.before);
    setPhase('working');
    const from = changed.map((it) => joinPath(folderPath, it.before));
    const to = changed.map((it) => joinPath(folderPath, it.after));
    const errs = await getPandoraCore().renameBatch(from, to);
    const failed = errs.filter((e) => e !== 0).length;
    notifyFileChanges({ removed: from.filter((_, i) => errs[i] === 0), added: to.filter((_, i) => errs[i] === 0) });
    setPhase('done');
    Haptics.notificationAsync(failed ? Haptics.NotificationFeedbackType.Warning : Haptics.NotificationFeedbackType.Success);
    doneTimer.current = setTimeout(() => onRenamed(changed.length - failed, failed), DONE_HOLD_MS);
  };

  return {
    options,
    setPattern: (pattern: string) => patch({ pattern }),
    addToken: (token: string) => setOptions((o) => ({ ...o, pattern: insertToken(o.pattern, token) })),
    step: (delta: number) => setOptions((o) => ({ ...o, start: Math.max(0, o.start + delta) })),
    toggleFind: () => setOptions((o) => ({ ...o, findEnabled: !o.findEnabled })),
    setFind: (find: string) => patch({ find }),
    setReplace: (replace: string) => patch({ replace }),
    items,
    check,
    phase,
    reset,
    submit,
  };
}
