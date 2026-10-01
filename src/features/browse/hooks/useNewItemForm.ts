import * as Haptics from 'expo-haptics';
import { getPandoraCore } from 'pandora-core';
import { useCallback, useState } from 'react';

import { notifyFileChanges } from '@/features/storage/services/fileChanges';
import { joinPath } from '@/lib/files';

import type { NewKind } from '../types';
import { createErrorMessage, finalItemName, validateName, type NameCheck } from '../utils/validateName';

/** Inputs for `useNewItemForm`. */
export interface NewItemFormInput {
  /** Absolute folder path the item is created in. */
  parentPath: string;
  /** Names already in the folder, for duplicate detection. */
  existingNames: Set<string>;
  kind: NewKind;
  /** Called after a successful create, with the final on-disk name. */
  onCreated: (name: string) => void;
}

/**
 * Form state for the New item sheet: the typed name, live validation, and the create call.
 *
 * @param input - Parent folder, existing names, kind and success callback.
 * @returns `name` / `setName`, the current `check` (tone + message), `reset()` for when the
 *   sheet opens, `clearError()`, and `create()` which returns true on success.
 */
export function useNewItemForm({ parentPath, existingNames, kind, onCreated }: NewItemFormInput) {
  const [name, setNameState] = useState('');
  const [error, setError] = useState<string | null>(null);
  const check: NameCheck = error ? { tone: 'bad', message: error } : validateName(name, existingNames, kind);

  const setName = useCallback((next: string) => {
    setError(null);
    setNameState(next);
  }, []);

  const reset = useCallback(() => {
    setNameState('');
    setError(null);
  }, []);

  const create = (): boolean => {
    if (check.tone !== 'ok') return false;
    const finalName = finalItemName(name, kind);
    const path = joinPath(parentPath, finalName);
    const core = getPandoraCore();
    const errno = kind === 'folder' ? core.createFolder(path) : core.createFile(path);
    if (errno !== 0) {
      setError(createErrorMessage(errno, finalName));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return false;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    notifyFileChanges({ added: [path] });
    onCreated(finalName);
    return true;
  };

  return { name, setName, check, reset, clearError: () => setError(null), create };
}
