/** Plain-language explanations of per-file transfer errors. Pure functions, no React. */

/** Why a file failed, for the Job detail problem list. */
export interface Problem {
  /** Short code chip, e.g. "EACCES". */
  code: string;
  /** One-line reason. */
  reason: string;
  /** What to try next. */
  tip: string;
}

/** Explanations keyed by errno (Linux numbering, as on Android). */
const PROBLEMS: Record<number, Problem> = {
  1: { code: 'EPERM', reason: 'Pandora isn’t allowed to change this file.', tip: 'Check that All files access is on, or pick another folder.' },
  2: { code: 'ENOENT', reason: 'The file was moved or deleted before it could be copied.', tip: 'Find it again and retry, or skip it.' },
  5: { code: 'EIO', reason: 'The storage reported a read or write error.', tip: 'The original may be damaged. Try opening it first.' },
  13: { code: 'EACCES', reason: 'Pandora isn’t allowed to write there.', tip: 'Check that All files access is on, or pick another folder.' },
  17: { code: 'EEXIST', reason: 'A file with this name already exists there.', tip: 'Retry and choose Replace or Keep both.' },
  18: { code: 'EXDEV', reason: 'The file couldn’t be moved between storages.', tip: 'Usually fine on retry.' },
  22: {
    code: 'EINVAL',
    reason: 'The name has characters this storage doesn’t allow.',
    tip: 'SD cards use exFAT, which doesn’t allow : * ? " < > | in names. Rename it and retry.',
  },
  28: { code: 'ENOSPC', reason: 'There wasn’t enough free space at the destination.', tip: 'Free up space there, then retry.' },
  30: { code: 'EROFS', reason: 'The destination is read-only.', tip: 'Pick a different folder or storage.' },
  36: { code: 'ENAMETOOLONG', reason: 'The name or path is too long for the destination.', tip: 'Shorten the name and retry.' },
  125: { code: 'CANCELLED', reason: 'Not finished because the job was stopped.', tip: 'Retry to finish the rest.' },
};

/**
 * @param errno - Error number from the native queue (non-zero).
 * @returns Code, reason and tip; a generic one for unknown errors.
 */
export function problemFor(errno: number): Problem {
  return PROBLEMS[errno] ?? { code: `E${errno}`, reason: `Something went wrong (error ${errno}).`, tip: 'Retry, or skip this file.' };
}
