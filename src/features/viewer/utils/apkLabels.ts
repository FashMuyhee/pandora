/** Labels for the APK details screen. Pure, no React. */

import type { ApkInfo, ApkPermission } from 'pandora-core';

import { formatBytes } from '@/lib/format';

/** Android release per API level (the ones apps still target). */
const ANDROID_VERSIONS: Record<number, string> = {
  21: '5', 22: '5.1', 23: '6', 24: '7', 25: '7.1', 26: '8', 27: '8.1', 28: '9', 29: '10', 30: '11', 31: '12',
  32: '12L', 33: '13', 34: '14', 35: '15', 36: '16', 37: '17',
};

/**
 * "Android 10+" for a minimum API level.
 *
 * @param minSdk - Minimum API level (0 when unknown).
 * @returns The label, or "API n+" for levels not in the table.
 */
export function androidLabel(minSdk: number): string {
  if (minSdk <= 0) return '';
  const name = ANDROID_VERSIONS[minSdk];
  return name ? `Android ${name}+` : `API ${minSdk}+`;
}

/**
 * Chips under the app name: version, size, minimum Android and native ABIs.
 *
 * @param info - The APK's details.
 * @param size - File size in bytes.
 * @returns Chip labels.
 */
export function apkChips(info: ApkInfo, size: number): string[] {
  return [
    info.versionName ? `v${info.versionName} (${info.versionCode})` : `(${info.versionCode})`,
    size ? formatBytes(size) : '',
    androidLabel(info.minSdk),
    info.abis.length ? info.abis.join(', ') : '',
  ].filter(Boolean);
}

/**
 * Readable name of a permission: the system label with a capital, else the constant in words.
 *
 * @param p - The permission.
 * @returns e.g. "Take pictures and videos" or "Manage external storage".
 */
export function permissionTitle(p: ApkPermission): string {
  if (p.label) return p.label[0]!.toUpperCase() + p.label.slice(1);
  const constant = p.name.slice(p.name.lastIndexOf('.') + 1);
  const words = constant.toLowerCase().replace(/_/g, ' ');
  return words[0]!.toUpperCase() + words.slice(1);
}

/**
 * Short constant for the expanded row: "android.permission.CAMERA" → "CAMERA".
 *
 * @param name - Full permission name.
 * @returns The constant, or the full name for non-Android permissions.
 */
export function permissionConstant(name: string): string {
  return name.startsWith('android.permission.') ? name.slice('android.permission.'.length) : name;
}

/**
 * Splits a SHA-256 hex string into groups of 4 for readability.
 *
 * @param hex - Lowercase hex.
 * @returns e.g. "a215 2a52 bd69 …".
 */
export function groupHex(hex: string): string {
  return hex.replace(/(.{4})/g, '$1 ').trim();
}

/**
 * Folder name an APK extracts into, like the design's "pandora-0.1.0": app label and version,
 * with characters folders can't hold replaced.
 *
 * @param info - The parsed APK.
 * @param fileName - The APK's file name, used when it has no label.
 * @returns A safe folder name.
 */
export function apkFolderName(info: Pick<ApkInfo, 'label' | 'versionName'>, fileName: string): string {
  const base = info.label.trim() || fileName.replace(/\.apk$/i, '');
  const name = info.versionName ? `${base}-${info.versionName}` : base;
  // FAT/exFAT cards reject these; a leading dot would hide the folder.
  return name.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').replace(/^\.+/, '').trim() || 'apk';
}
