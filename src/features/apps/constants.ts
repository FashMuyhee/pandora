/** User apps or updated system apps. */
export type AppTab = 'user' | 'system';

/** App list order. */
export type AppSort = 'size' | 'name' | 'recent';

/** Sort chip labels, and the order the chip cycles through. */
export const SORT_LABELS: Record<AppSort, string> = { size: 'Size', name: 'Name', recent: 'Recent' };
export const SORT_CYCLE: AppSort[] = ['size', 'name', 'recent'];

/** Where "Backup APK" saves, under internal storage (AppDetail artboard). */
export const BACKUP_FOLDER = 'Backups/APKs';

/** Apps unused for this long say so in their row. */
export const IDLE_MS = 90 * 86_400_000;

/** Bar colours for app, data and cache (AppManager artboard). */
export const SIZE_COLORS = { app: '#A8E07A', data: '#6FE0CF', cache: '#5A5A64' } as const;
