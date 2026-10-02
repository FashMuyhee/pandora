import { getPandoraCore, type ArchiveFormat, type ArchiveTask, type FileEntry } from 'pandora-core';
import { useCallback, useState } from 'react';

import { displayPath } from '@/features/access/utils/volumes';
import { basename, joinPath } from '@/lib/files';

import { DEFAULT_LEVEL } from '../constants';
import { startCompress } from '../services/archiveTasks';
import { checkArchiveName, checkPassword, defaultArchiveName, estimateArchiveBytes, formatExt, sizeMix } from '../utils/compress';
import { useArchiveTask } from './useArchiveTask';

/** Something to pack: the entry and its absolute path. */
export interface CompressSource {
  entry: FileEntry;
  path: string;
}

/** Inputs for `useCompressForm`. */
export interface CompressFormInput {
  sources: CompressSource[];
  /** Folder the archive is saved in. */
  folder: string;
  /** Called with the finished task (done, cancelled or failed). */
  onFinished: (task: ArchiveTask) => void;
}

/**
 * State of the Compress sheet (Compress artboard): format, level, optional password, name with
 * live validation, an estimated size, and the compression task itself.
 *
 * @param input - Sources, destination folder and the finish callback.
 * @returns Field values and setters, checks, `estimate` / `total` bytes, `prepare()` (call when
 *   the sheet opens), `submit()`, `valid`, and `phase` / `progress` for the primary button.
 */
export function useCompressForm({ sources, folder, onFinished }: CompressFormInput) {
  const [format, setFormat] = useState<ArchiveFormat>('zip');
  const [level, setLevel] = useState(DEFAULT_LEVEL);
  const [encrypt, setEncrypt] = useState(false);
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [existing, setExisting] = useState<Set<string>>(() => new Set());
  const [folderBytes, setFolderBytes] = useState<Map<string, number>>(() => new Map());
  const job = useArchiveTask();

  const entries = sources.map((s) => s.entry);
  const ext = formatExt(format);
  // Only zip is encrypted (AES-256); 7z writing has no encryption and tar can't have any.
  const canEncrypt = format === 'zip';
  const passwordOn = encrypt && canEncrypt;
  const nameCheck = checkArchiveName(name, ext, existing, displayPath(folder));
  const passwordCheck = passwordOn ? checkPassword(password) : null;
  const valid = nameCheck.ok && (passwordCheck?.ok ?? true);

  const sized = sources.map((s) => ({ entry: s.entry, bytes: s.entry.kind === 'directory' ? (folderBytes.get(s.entry.name) ?? 0) : s.entry.size }));
  const total = sized.reduce((n, s) => n + s.bytes, 0);
  const estimate = estimateArchiveBytes(sizeMix(sized), level, format);

  /** Resets the form and reads the destination's names and folder sizes. */
  const prepare = useCallback(() => {
    job.reset();
    setFormat('zip');
    setLevel(DEFAULT_LEVEL);
    setEncrypt(false);
    setPassword('');
    setName(defaultArchiveName(entries, basename(folder)));
    void getPandoraCore()
      .listDirectory(folder, { includeHidden: true })
      .then((r) => setExisting(new Set(r.entries.map((e) => e.name))));
    // Folder sizes come from the name index (instant); without it folders count as 0 in the estimate.
    void getPandoraCore()
      .folderUsage(folder)
      .then((u) => setFolderBytes(new Map(u.items.map((i) => [i.name, i.bytes]))));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once per opening, with that opening's sources
  }, [folder, sources]);

  const submit = useCallback(async () => {
    if (!valid || job.phase !== 'idle') return;
    const final = await job.run((onProgress) =>
      startCompress(
        {
          sources: sources.map((s) => s.path),
          destination: joinPath(folder, `${name.trim()}${ext}`),
          format,
          level,
          password: passwordOn ? password : '',
        },
        onProgress,
      ),
    );
    onFinished(final);
  }, [valid, job, sources, folder, name, ext, format, level, passwordOn, password, onFinished]);

  return {
    format,
    setFormat,
    level,
    setLevel,
    canEncrypt,
    passwordOn,
    toggleEncrypt: () => setEncrypt((v) => !v),
    password,
    setPassword,
    name,
    setName,
    ext,
    nameCheck,
    passwordCheck,
    total,
    estimate,
    hasFolders: entries.some((e) => e.kind === 'directory'),
    valid,
    prepare,
    submit,
    cancelTask: job.cancel,
    phase: job.phase,
    task: job.task,
  };
}
