import type { HybridObject } from 'react-native-nitro-modules';

/** An installed app (App manager). */
export interface InstalledApp {
  packageName: string;
  label: string;
  versionName: string;
  versionCode: number;
  /** Preinstalled with the system (only updated ones are listed). */
  system: boolean;
  /** APK files, in bytes. */
  appBytes: number;
  /** User data, in bytes (0 while `sizesKnown` is false). */
  dataBytes: number;
  /** Cache, in bytes (0 while `sizesKnown` is false). */
  cacheBytes: number;
  /** Data and cache sizes need Usage access; without it only `appBytes` is real. */
  sizesKnown: boolean;
  /** Last time the app was in the foreground (ms); 0 when unknown (no Usage access, or never). */
  lastUsedMs: number;
  installedMs: number;
  updatedMs: number;
  targetSdk: number;
  minSdk: number;
  /** Split APKs besides the base one. */
  splitCount: number;
  /** Path of the base APK. */
  apkPath: string;
}

/** Installed apps: sizes, icons, backups, uninstall (Kotlin). */
export interface AppManager extends HybridObject<{ android: 'kotlin' }> {
  /** User apps and updated system apps, with sizes when Usage access is granted. */
  listApps(): Promise<InstalledApp[]>;
  /** PNG of an app's icon in the app cache; '' when it can't be drawn. */
  appIcon(packageName: string): Promise<string>;
  /** Usage access is granted (needed for data/cache sizes and "last used"). */
  hasUsageAccess(): boolean;
  /** Opens the system Usage access page. */
  openUsageAccessSettings(): void;
  /** Opens the app's page in Android settings (storage, cache, permissions). */
  openAppSettings(packageName: string): boolean;
  /** Asks the system to uninstall an app (the user confirms). */
  uninstall(packageName: string): boolean;
  isInstalled(packageName: string): boolean;
  /**
   * Copies an app's APK into `folder` as "<label>-<version>.apk", or all split APKs as one
   * ".apks" file. Resolves with the new file's path, or '' when it failed.
   */
  backupApk(packageName: string, folder: string): Promise<string>;
  /** Shows the share sheet for an app's APK (split apps share an .apks bundle). */
  shareApk(packageName: string): Promise<boolean>;
  /**
   * The APK files (of `paths`) whose app is already installed at the same or a newer version
   * (the Clean tab's "Installed APKs").
   */
  installedApkFiles(paths: string[]): Promise<string[]>;
}
