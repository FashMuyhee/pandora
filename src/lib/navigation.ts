/**
 * Typed navigation helpers. Screens call these instead of building `router.push` objects by
 * hand, so every route and its params live in one place.
 */

import { router } from 'expo-router';
import type { FileCategory } from 'pandora-core';

/** Params accepted by the search screen. */
export interface SearchParams {
  /** Folder to search inside; omit for all storage. */
  root?: string;
  /** Query to prefill, e.g. ".pdf". */
  q?: string;
}

/**
 * Which stack a folder screen lives in. `files`: the Files tab (dock visible). `root`: folders
 * opened from Home, Search and other screens outside Files; they stack above the tabs, so Back
 * walks back through them and then returns to where they were opened from.
 */
export type FolderStack = 'files' | 'root';

const FOLDER_ROUTE = { files: '/files/folder', root: '/folder' } as const;

/**
 * Pushes the folder browser for a real (POSIX) folder.
 *
 * @param path - Absolute folder path.
 * @param stack - Stack to push onto (default `root`: screens outside the Files tab).
 */
export function openFolder(path: string, stack: FolderStack = 'root'): void {
  router.push({ pathname: FOLDER_ROUTE[stack], params: { path } });
}

/**
 * Pushes the folder browser for a folder granted through the system picker (SAF).
 *
 * @param uri - The tree URI the picker returned.
 * @param name - Display name of the folder.
 */
export function openPickedFolder(uri: string, name: string): void {
  router.push({ pathname: '/files/folder', params: { uri, name } });
}

/** A stack navigator's routes, as `useNavigation().getState()` reports them. */
export interface StackRoutesState {
  index: number;
  routes: readonly { name: string; params?: object }[];
}

/** The part of a screen's `navigation` object (`useNavigation()`) that `goBackToFolder` uses. */
export interface StackNavigatorHandle {
  getState: () => StackRoutesState | undefined;
  dispatch: (action: { type: 'POP'; payload: { count: number } }) => void;
}

/**
 * How many screens to pop to get back to a folder already on the stack below the current one.
 *
 * @param state - The stack's routes and focused index.
 * @param routeName - Route to look for (`folder`, or `index` for the Files tab root).
 * @param path - Folder path the route must show (ignored for `index`, which has no params).
 * @returns The number of screens to pop, or 0 when the folder isn't below the current screen.
 */
export function folderRouteDistance(state: StackRoutesState, routeName: string, path: string): number {
  for (let i = state.index - 1; i >= 0; i--) {
    const route = state.routes[i];
    if (route?.name !== routeName) continue;
    if (routeName === 'index' || (route.params as { path?: string } | undefined)?.path === path) return state.index - i;
  }
  return 0;
}

/**
 * Breadcrumb jump: pops back to the folder when it is already on this screen's stack, otherwise
 * opens it on top. (expo-router's `dismissTo` can't be used: it matches the first route with the
 * same name, which for folder-in-folder is the current screen, so the tap did nothing.)
 *
 * @param path - Absolute folder path of the ancestor.
 * @param stack - Stack the current folder screen lives in.
 * @param isFilesRoot - True when `path` is the Files tab's root folder, which has its own route.
 * @param navigation - The current screen's navigator (`useNavigation()`).
 */
export function goBackToFolder(path: string, stack: FolderStack, isFilesRoot: boolean, navigation: StackNavigatorHandle): void {
  const filesRoot = stack === 'files' && isFilesRoot;
  const state = navigation.getState();
  const count = state ? folderRouteDistance(state, filesRoot ? 'index' : 'folder', path) : 0;
  if (count > 0) navigation.dispatch({ type: 'POP', payload: { count } });
  else if (filesRoot) router.navigate('/files');
  else openFolder(path, stack);
}

/**
 * Opens the search screen.
 *
 * @param params - Optional folder scope and prefilled query.
 */
export function openSearch(params: SearchParams = {}): void {
  router.push({ pathname: '/search', params: { ...params } });
}

/**
 * Opens a file in Pandora's viewer for its type (pictures page through their folder).
 *
 * @param path - Absolute path of the file.
 * @param external - Opened for another app ("Open with"): closing it returns to that app.
 */
export function openViewer(path: string, external = false): void {
  router.push({ pathname: '/viewer', params: external ? { path, external: '1' } : { path } });
}

/**
 * Opens an archive (zip, 7z, tar…) like a folder.
 *
 * @param path - Absolute path of the archive.
 * @param external - Opened for another app ("Open with"): closing it returns to that app.
 */
export function openArchive(path: string, external = false): void {
  router.push({ pathname: '/archive', params: external ? { path, external: '1' } : { path } });
}

/**
 * A list of files the collection screen can show: a file category (Home's tiles and chips),
 * files over 100 MB (`large`), Home's `recent` and `favourites` ("View all"), one tag's files
 * (`tagged`), or a Clean group
 * to review (`oldDownloads`, `installedApks`, `screenshots`, `thumbnails`).
 */
export type CollectionKind = FileCategory | 'large' | 'recent' | 'favourites' | 'tagged' | 'oldDownloads' | 'installedApks' | 'screenshots' | 'thumbnails';

/**
 * Opens the collection screen: every file of a category, large files, recents, favourites or a tag.
 *
 * @param kind - Collection to list.
 * @param tag - Tag id, for `tagged`.
 */
export function openCollection(kind: CollectionKind, tag?: string): void {
  router.push({ pathname: '/category', params: tag ? { kind, tag } : { kind } });
}

/** Opens the Duplicates tool. */
export function openDuplicates(): void {
  router.push('/duplicates');
}

/** Opens the storage analyzer. */
export function openAnalyzer(): void {
  router.push('/analyzer');
}

/** Opens the App manager. */
export function openApps(): void {
  router.push('/apps');
}

/**
 * Opens one installed app's details.
 *
 * @param pkg - Package name.
 */
export function openAppDetail(pkg: string): void {
  router.push({ pathname: '/apps/[pkg]', params: { pkg } });
}

/** Opens the Save screen for files another app shared with Pandora. */
export function openReceive(): void {
  router.push('/receive');
}

/** Opens Wi-Fi transfer (starts the server). */
export function openWifiTransfer(): void {
  router.push('/wifi');
}

/** Resets a forgotten vault passcode with the recovery phrase. */
export function openVaultReset(): void {
  router.push('/vault/reset');
}

/** Opens the vault (setup, lock or its files). */
export function openVault(): void {
  router.push('/vault');
}

/**
 * Shows the vault's recovery phrase: step 2 of setup, or again from Settings (asks to unlock first).
 *
 * @param setup - Right after creating the vault.
 */
export function openRecoveryPhrase(setup = false): void {
  router.push(setup ? { pathname: '/vault/recovery', params: { setup: '1' } } : '/vault/recovery');
}

/**
 * Opens a Settings page.
 *
 * @param page - Which page.
 */
export function openSettingsPage(page: 'appearance' | 'security' | 'files' | 'passcode' | 'about' | 'backup'): void {
  router.push(`/settings/${page}`);
}

/** Opens the Trash screen. */
export function openTrash(): void {
  router.push('/trash');
}

/** Opens the Operations screen (the transfer queue). */
export function openOperations(): void {
  router.push('/operations');
}

/**
 * Opens one transfer job's detail.
 *
 * @param id - Job id from the native queue.
 */
export function openJob(id: string): void {
  router.push({ pathname: '/operations/[id]', params: { id } });
}

/**
 * Swaps the current job detail for another job (after Retry queues a new one).
 *
 * @param id - Job id from the native queue.
 */
export function replaceJob(id: string): void {
  router.replace({ pathname: '/operations/[id]', params: { id } });
}

/** Takes over `goBack` on a screen with nothing under it; returns true when it handled it. */
let rootBack: (() => boolean) | null = null;

/**
 * Lets the screen at the bottom of the stack decide what closing it means (a file opened for
 * another app returns to that app instead of showing Home).
 *
 * @param handler - Called by `goBack` when there is nothing to go back to; null to clear.
 */
export function setRootBackHandler(handler: (() => boolean) | null): void {
  rootBack = handler;
}

/**
 * Closes the current screen. A screen the app was launched straight into (a file from another
 * app, a launcher shortcut) has nothing under it, so it is replaced by Home instead, unless it
 * registered its own handler (`setRootBackHandler`).
 */
export function goBack(): void {
  if (router.canGoBack()) router.back();
  else if (!rootBack?.()) router.replace('/');
}
