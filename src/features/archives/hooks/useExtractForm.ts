import { getPandoraCore, getStorageAccess, type ArchiveInfo, type ArchiveTask, type ConflictPolicy } from 'pandora-core';
import { useCallback, useRef, useState } from 'react';

import { volumeFor, volumeShortName } from '@/features/access/utils/volumes';
import { basename, dirname } from '@/lib/files';

import { inspectArchive, rememberedPassword, rememberPassword, startExtract } from '../services/archiveTasks';
import type { ExtractTarget } from '../types';
import { archiveCounts, archiveStem, selectionTotals, topLevelNames } from '../utils/archiveTree';
import { useArchiveTask } from './useArchiveTask';

/** Inputs for `useExtractForm`. */
export interface ExtractFormInput {
  /** Archive path; null while nothing is being extracted. */
  archive: string | null;
  /** Entry paths to extract; empty for everything. */
  picked: readonly string[];
  onFinished: (task: ArchiveTask) => void;
}

/**
 * State of the Extract sheet (Extract artboard): archive stats, where to extract (here, a new
 * folder, or a chosen folder), the name-clash policy, free space, a password when the archive
 * is locked, and the extraction task.
 *
 * @param input - Archive, chosen entries and the finish callback.
 * @returns `info` (null while reading), counts, `target` / `setTarget`, `chosen` / `choose(path)`,
 *   `policy` / `setPolicy`, `clashes`, `needed` / `free` bytes, password state and `unlock()`,
 *   `prepare()` (on open), `submit()`, `phase` and `task`.
 */
export function useExtractForm({ archive, picked, onFinished }: ExtractFormInput) {
  const [info, setInfo] = useState<ArchiveInfo | null>(null);
  const [password, setPassword] = useState('');
  const [target, setTarget] = useState<ExtractTarget>('newFolder');
  const [chosen, setChosen] = useState<string | null>(null);
  const [policy, setPolicy] = useState<ConflictPolicy>('keepBoth');
  const [names, setNames] = useState<Set<string>>(() => new Set());
  const [free, setFree] = useState(0);
  const job = useArchiveTask();
  // Reopening after "Choose folder…" keeps the form as it was.
  const keepForm = useRef(false);

  const here = archive ? dirname(archive) : '';
  const parent = target === 'chosen' && chosen ? chosen : here;
  const newFolderName = archive ? archiveStem(basename(archive)) : '';
  const folderName = target === 'newFolder' ? newFolderName : '';

  /** Names already in `folder` (for clashes) and free space on its volume, read fresh. */
  const listNames = useCallback((folder: string) => {
    const volume = volumeFor(folder);
    setFree(getStorageAccess().getVolumes().find((v) => v.path === volume?.path)?.freeBytes ?? 0);
    void getPandoraCore()
      .listDirectory(folder, { includeHidden: true })
      .then((r) => setNames(new Set(r.entries.map((e) => e.name))));
  }, []);

  const read = useCallback(
    async (pw: string) => {
      if (!archive) return;
      const result = await inspectArchive(archive, pw);
      setInfo(result);
      if (result.status === 'ok' && pw) rememberPassword(archive, pw);
    },
    [archive],
  );

  const prepare = useCallback(() => {
    if (keepForm.current) {
      keepForm.current = false;
      return;
    }
    job.reset();
    setInfo(null);
    setTarget('newFolder');
    setChosen(null);
    setPolicy('keepBoth');
    const pw = archive ? rememberedPassword(archive) : '';
    setPassword(pw);
    listNames(here);
    void read(pw);
  }, [job, archive, here, listNames, read]);

  /** A folder picked in the destination picker; the sheet reopens on it. */
  const choose = useCallback(
    (folder: string) => {
      keepForm.current = true;
      setChosen(folder);
      setTarget('chosen');
      listNames(folder);
    },
    [listNames],
  );

  const pickTarget = useCallback(
    (next: ExtractTarget) => {
      setTarget(next);
      if (next === 'here') listNames(here);
    },
    [here, listNames],
  );

  const entries = info?.status === 'ok' ? info.entries : [];
  const counts = archiveCounts(entries, picked);
  const needed = selectionTotals(entries, picked).bytes;
  const clashes = folderName ? 0 : topLevelNames(entries, picked).filter((n) => names.has(n)).length;
  const volume = volumeFor(parent);

  const submit = useCallback(async () => {
    if (!archive || info?.status !== 'ok' || job.phase !== 'idle') return;
    const final = await job.run((onProgress) => startExtract({ archive, password, parent, folderName, entries: [...picked], policy }, onProgress));
    onFinished(final);
  }, [archive, info, job, password, parent, folderName, picked, policy, onFinished]);

  return {
    info,
    counts,
    target,
    setTarget: pickTarget,
    here,
    chosen,
    choose,
    newFolderName,
    policy,
    setPolicy,
    clashes,
    needed,
    free,
    volumeName: volumeShortName(volume),
    password,
    setPassword,
    unlock: () => void read(password),
    prepare,
    submit,
    cancelTask: job.cancel,
    phase: job.phase,
    task: job.task,
  };
}
