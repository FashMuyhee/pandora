import * as Haptics from 'expo-haptics';
import { getPandoraCore, type FileEntry } from 'pandora-core';
import { useEffect, useRef, useState } from 'react';

import type { Phase } from '@/components/ui/PhaseButton';
import { notifyFileChanges } from '@/features/storage/services/fileChanges';
import { joinPath } from '@/lib/files';

import { extensionWarning, joinName, splitName, validateRename } from '../utils/renameName';
import type { NameCheck } from '../utils/validateName';
import { createErrorMessage } from '../utils/validateName';

/** How long the "Renamed" state shows before the sheet closes, in ms. */
const DONE_HOLD_MS = 650;

/** Inputs for `useRenameForm`. */
export interface RenameFormInput {
  /** The entry being renamed (null while the sheet has nothing to show). */
  entry: FileEntry | null;
  /** Absolute folder path the entry lives in. */
  folderPath: string;
  /** Names in the folder, for clash detection. */
  existingNames: ReadonlySet<string>;
  /** Called once the "Renamed" state has shown, with the new name. */
  onRenamed: (newName: string) => void;
}

/**
 * Form state for the Rename sheet (Rename artboard).
 *
 * The extension is locked by default: the field edits only the stem and the extension shows as
 * a pill. Turning the lock off puts the full name in the field.
 *
 * @param input - Entry, folder and callbacks.
 * @returns `value` / `setValue` (field text), `locked` / `toggleLock()`, `originalExt`,
 *   `candidate` (full new name), `check`, `warning`, `phase`, `reset()` and `submit()`.
 */
export function useRenameForm({ entry, folderPath, existingNames, onRenamed }: RenameFormInput) {
  const isFolder = entry?.kind === 'directory';
  const original = splitName(entry?.name ?? '', isFolder);
  const [value, setValueState] = useState(original.stem);
  const [locked, setLocked] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const doneTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (doneTimer.current) clearTimeout(doneTimer.current);
  }, []);

  const hasExt = original.ext !== '';
  const candidate = locked && hasExt ? joinName(value, original.ext) : value;
  const newExt = splitName(candidate, isFolder).ext;
  // With the extension locked, an empty stem would still pass as ".jpg" and hide the file.
  const emptyStem = locked && hasExt && !value.trim();
  const check: NameCheck = error
    ? { tone: 'bad', message: error }
    : emptyStem
      ? { tone: 'bad', message: 'Name can’t be empty' }
      : validateRename(candidate, entry?.name ?? '', existingNames);
  const warning = extensionWarning(original.ext, locked, newExt);

  const setValue = (text: string) => {
    setError(null);
    setValueState(text);
  };

  /** Swaps between editing the stem (locked) and the full name (unlocked). */
  const toggleLock = () => {
    setError(null);
    if (locked) setValueState(joinName(value, original.ext));
    else setValueState(splitName(value, isFolder).stem);
    setLocked(!locked);
  };

  /** Back to the entry's current name; call when the sheet opens. */
  const reset = () => {
    if (doneTimer.current) clearTimeout(doneTimer.current);
    setValueState(original.stem);
    setLocked(true);
    setError(null);
    setPhase('idle');
  };

  const submit = () => {
    if (!entry || check.tone !== 'ok' || phase !== 'idle') return;
    setPhase('working');
    const errno = getPandoraCore().renameEntry(joinPath(folderPath, entry.name), joinPath(folderPath, candidate));
    if (errno !== 0) {
      setPhase('idle');
      setError(createErrorMessage(errno, candidate));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    setPhase('done');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    notifyFileChanges({ removed: [joinPath(folderPath, entry.name)], added: [joinPath(folderPath, candidate)] });
    doneTimer.current = setTimeout(() => onRenamed(candidate), DONE_HOLD_MS);
  };

  return { value, setValue, locked, toggleLock, hasExt, originalExt: original.ext, candidate, check, warning, phase, reset, submit };
}
