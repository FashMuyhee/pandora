/** Trash folder under each volume root; dot-prefixed so listings and search hide it. */
export const TRASH_DIR = '.Pandora/Trash';

/** Auto-delete periods in days; 0 means never. The Trash screen cycles through them in order. */
export const RETENTION_CYCLE = [30, 60, 0, 14] as const;

/** Default auto-delete period, promised in onboarding ("Deletes go to Trash first, for 30 days"). */
export const DEFAULT_RETENTION_DAYS = 30;

/** Seconds the Undo snackbar stays up after moving items to the trash. */
export const UNDO_SECONDS = 6;

export const DAY_MS = 86_400_000;
