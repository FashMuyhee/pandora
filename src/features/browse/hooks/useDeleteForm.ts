import * as Haptics from 'expo-haptics';
import type { FileEntry } from 'pandora-core';
import { useEffect, useRef, useState } from 'react';

import type { Phase } from '@/components/ui/PhaseButton';
import { deletePermanently, moveToTrash } from '@/features/trash/services/trashService';
import type { TrashedRef } from '@/features/trash/types';
import { joinPath } from '@/lib/files';

/** How long the done state shows before the sheet closes, in ms. */
const DONE_HOLD_MS = 600;

/** Trash (default, undoable) or delete for good. */
export type DeleteMode = 'trash' | 'permanent';

/** Outcome of a delete, for the follow-up snackbar or toast. */
export type DeleteOutcome =
  | { mode: 'trash'; moved: TrashedRef[]; failed: number }
  | { mode: 'permanent'; deleted: number; bytes: number; failed: number };

/** Inputs for `useDeleteForm`. */
export interface DeleteFormInput {
  entries: FileEntry[];
  folderPath: string;
  /** Called once the done state has shown. */
  onDone: (outcome: DeleteOutcome) => void;
}

/**
 * State for the Delete sheet (DeleteConfirm artboard): the mode choice and the phased submit.
 *
 * @param input - Entries, folder and callback.
 * @returns `mode` / `setMode`, `phase`, `reset()` and `submit()`.
 */
export function useDeleteForm({ entries, folderPath, onDone }: DeleteFormInput) {
  const [mode, setMode] = useState<DeleteMode>('trash');
  const [phase, setPhase] = useState<Phase>('idle');
  const doneTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (doneTimer.current) clearTimeout(doneTimer.current);
  }, []);

  /** Back to "Move to Trash"; call when the sheet opens. */
  const reset = () => {
    if (doneTimer.current) clearTimeout(doneTimer.current);
    setMode('trash');
    setPhase('idle');
  };

  const submit = async () => {
    if (phase !== 'idle' || entries.length === 0) return;
    setPhase('working');
    const paths = entries.map((e) => joinPath(folderPath, e.name));
    let outcome: DeleteOutcome;
    if (mode === 'trash') {
      const { moved, failed } = await moveToTrash(paths);
      outcome = { mode: 'trash', moved, failed: failed.length };
    } else {
      const failed = await deletePermanently(paths);
      const failedSet = new Set(failed);
      const deleted = entries.filter((e) => !failedSet.has(joinPath(folderPath, e.name)));
      outcome = { mode: 'permanent', deleted: deleted.length, bytes: deleted.reduce((s, e) => s + (e.kind === 'file' ? e.size : 0), 0), failed: failed.length };
    }
    setPhase('done');
    Haptics.notificationAsync(outcome.failed ? Haptics.NotificationFeedbackType.Warning : Haptics.NotificationFeedbackType.Success);
    doneTimer.current = setTimeout(() => onDone(outcome), DONE_HOLD_MS);
  };

  return { mode, setMode, phase, reset, submit };
}
