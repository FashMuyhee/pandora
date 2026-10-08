import * as Haptics from 'expo-haptics';
import type { FileEntry } from 'pandora-core';
import { useEffect, useRef, useState } from 'react';

import type { Phase } from '@/components/ui/PhaseButton';
import { readFilesSettings } from '@/features/settings/services/filesSettings';
import { deletePermanently, moveToTrash } from '@/features/trash/services/trashService';
import type { TrashedRef } from '@/features/trash/types';

import type { PathOf } from '../types';

/** How long the done state shows before the sheet closes, in ms. */
const DONE_HOLD_MS = 600;

/** Trash (default, undoable) or delete for good. */
export type DeleteMode = 'trash' | 'permanent';

/** "Move to Trash" unless the trash is turned off in Files & trash settings. */
const defaultMode = (): DeleteMode => (readFilesSettings().useTrash ? 'trash' : 'permanent');

/** Outcome of a delete, for the follow-up snackbar or toast. */
export type DeleteOutcome =
  | { mode: 'trash'; moved: TrashedRef[]; failed: number; /** Space the moved items take, when the caller knows it. */ bytes?: number }
  | { mode: 'permanent'; deleted: number; bytes: number; failed: number };

/** Inputs for `useDeleteForm`. */
export interface DeleteFormInput {
  entries: FileEntry[];
  /** Where each entry lives. */
  pathOf: PathOf;
  /** Called once the done state has shown. */
  onDone: (outcome: DeleteOutcome) => void;
}

/**
 * State for the Delete sheet (DeleteConfirm artboard): the mode choice and the phased submit.
 *
 * @param input - Entries, their paths and callback.
 * @returns `mode` / `setMode`, `phase`, `reset()` and `submit()`.
 */
export function useDeleteForm({ entries, pathOf, onDone }: DeleteFormInput) {
  const [mode, setMode] = useState<DeleteMode>(defaultMode);
  const [phase, setPhase] = useState<Phase>('idle');
  const doneTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (doneTimer.current) clearTimeout(doneTimer.current);
  }, []);

  /**
   * Back to the default mode; call when the sheet opens. With "Confirm before delete" off and
   * the trash on, it moves the items straight away (the sheet only shows the progress).
   */
  const reset = () => {
    if (doneTimer.current) clearTimeout(doneTimer.current);
    setMode(defaultMode());
    setPhase('idle');
    const { useTrash, confirmDelete } = readFilesSettings();
    if (useTrash && !confirmDelete) void submit('trash');
  };

  const submit = async (forced?: DeleteMode) => {
    if ((phase !== 'idle' && !forced) || entries.length === 0) return;
    const chosen = forced ?? mode;
    setPhase('working');
    const paths = entries.map(pathOf);
    let outcome: DeleteOutcome;
    if (chosen === 'trash') {
      const { moved, failed } = await moveToTrash(paths);
      outcome = { mode: 'trash', moved, failed: failed.length };
    } else {
      const failed = await deletePermanently(paths);
      const failedSet = new Set(failed);
      const deleted = entries.filter((e) => !failedSet.has(pathOf(e)));
      outcome = { mode: 'permanent', deleted: deleted.length, bytes: deleted.reduce((s, e) => s + (e.kind === 'file' ? e.size : 0), 0), failed: failed.length };
    }
    setPhase('done');
    Haptics.notificationAsync(outcome.failed ? Haptics.NotificationFeedbackType.Warning : Haptics.NotificationFeedbackType.Success);
    doneTimer.current = setTimeout(() => onDone(outcome), DONE_HOLD_MS);
  };

  return { mode, setMode, phase, reset, submit: () => submit() };
}
