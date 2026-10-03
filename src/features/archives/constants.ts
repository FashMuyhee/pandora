import type { ArchiveFormat, ConflictPolicy } from 'pandora-core';

import type { ExtractPolicy } from './utils/extract';

/** How often a running extraction or compression is polled, in ms. */
export const TASK_POLL_MS = 200;

/** Formats the Compress sheet offers, in order, with the extension each adds. */
export const ARCHIVE_FORMATS: { value: ArchiveFormat; label: string; ext: string }[] = [
  { value: 'zip', label: 'ZIP', ext: '.zip' },
  { value: '7z', label: '7z', ext: '.7z' },
  { value: 'tar.gz', label: 'TAR.GZ', ext: '.tar.gz' },
];

/** Compression level names (0 Store … 3 Max). */
export const LEVEL_NAMES = ['Store', 'Fast', 'Normal', 'Max'] as const;

/** Level the Compress sheet starts on (Normal). */
export const DEFAULT_LEVEL = 2;

/** Shortest password the Compress sheet accepts, and the length it calls strong. */
export const PASSWORD_MIN = 6;
export const PASSWORD_STRONG = 10;

/** Name-clash choices in the Extract sheet (Extract artboard order). */
export const CONFLICT_POLICIES: { value: ExtractPolicy; label: string }[] = [
  { value: 'ask', label: 'Ask' },
  { value: 'skip', label: 'Skip' },
  { value: 'replace', label: 'Replace' },
  { value: 'keepBoth', label: 'Keep both' },
];

/** Choices for one clashing name when the policy is Ask. */
export const CLASH_CHOICES: { value: ConflictPolicy; label: string }[] = [
  { value: 'skip', label: 'Skip' },
  { value: 'replace', label: 'Replace' },
  { value: 'keepBoth', label: 'Both' },
];

/** What each failed-task error code means to the user. */
export const TASK_ERRORS: Record<string, string> = {
  wrongPassword: 'Wrong password',
  needsPassword: 'This archive needs a password',
  exists: 'An archive with that name already exists',
  space: 'Not enough free space',
  unsupported: "Pandora can't open this kind of archive",
  io: "Couldn't read or write the files",
};
