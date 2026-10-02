/** Builders for the action menus shown in the details sheet. */

import type { FileEntry } from 'pandora-core';

import { openEjectSettings, volumeFor, volumeShortName } from '@/features/access/utils/volumes';
import { openFolder, openSearch, type FolderStack } from '@/lib/navigation';

import type { DetailsAction, DetailsTarget, FolderStats, NewKind } from '../types';

/**
 * Actions for a long-pressed entry.
 *
 * @param entry - The entry.
 * @param path - Its absolute path, if known.
 * @param stack - Stack the folder screen lives in ("Open" pushes onto it).
 * @returns "Open" and "Search inside" for real folders; nothing for files (yet).
 */
export function entryActions(entry: FileEntry, path: string | undefined, stack: FolderStack): DetailsAction[] {
  if (entry.kind !== 'directory' || !path) return [];
  return [
    { label: 'Open', icon: 'folder', onPress: () => openFolder(path, stack) },
    { label: 'Search inside', icon: 'search', onPress: () => openSearch({ root: path }) },
  ];
}

/** Inputs for `folderActions`. */
export interface FolderActionsInput {
  /** Absolute path of the folder, when it is a real (POSIX) folder that could be read. */
  writablePath?: string;
  showHidden: boolean;
  onCreate: (kind: NewKind) => void;
  onViewOptions: () => void;
  onToggleHidden: () => void;
  onRefresh: () => void;
}

/**
 * The "More" menu for the folder on screen: actions that have no button of their own.
 *
 * @param input - Folder state and callbacks.
 * @returns Create and search actions (readable POSIX folders only), then view, hidden files and
 *   refresh, and Eject at the root of a removable drive.
 */
export function folderActions({ writablePath, showHidden, onCreate, onViewOptions, onToggleHidden, onRefresh }: FolderActionsInput): DetailsAction[] {
  const actions: DetailsAction[] = [];
  if (writablePath) {
    actions.push(
      { label: 'New folder', icon: 'newFolder', onPress: () => onCreate('folder') },
      { label: 'New text file', icon: 'newFile', onPress: () => onCreate('file') },
      { label: 'Search in this folder', icon: 'search', onPress: () => openSearch({ root: writablePath }) },
    );
  }
  actions.push(
    { label: 'View options', icon: 'viewOptions', onPress: onViewOptions },
    { label: 'Hidden files', icon: 'eye', hint: showHidden ? 'Shown' : 'Hidden', onPress: onToggleHidden },
    { label: 'Refresh', icon: 'refresh', onPress: onRefresh },
  );
  // At the top of an SD card or USB drive: eject it (through system settings).
  const volume = writablePath ? volumeFor(writablePath) : undefined;
  if (volume?.isRemovable && volume.path === writablePath) {
    actions.push({ label: `Eject ${volume.label}`, icon: 'eject', onPress: openEjectSettings });
  }
  return actions;
}

/**
 * Details subject for the folder on screen, synthesised from its listing.
 *
 * @param name - Folder display name.
 * @param path - Absolute path for POSIX folders; undefined for picker folders.
 * @param itemCount - Number of entries listed.
 * @param stats - Totals, when the folder was read successfully.
 * @returns A `DetailsTarget` for the details sheet.
 */
export function folderDetailsTarget(name: string, path: string | undefined, itemCount: number, stats: FolderStats | undefined): DetailsTarget {
  const volume = path ? volumeFor(path) : undefined;
  return {
    entry: { name, kind: 'directory', size: 0, modifiedMs: 0, hidden: name.startsWith('.'), isSymlink: false, childCount: itemCount },
    path,
    // A volume's root has no meaningful parent; name the volume instead.
    location: !path ? 'Picked with the system folder picker' : volume?.path === path ? volumeShortName(volume) : undefined,
    contents: stats,
  };
}
