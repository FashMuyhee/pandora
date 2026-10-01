/**
 * Typed navigation helpers. Screens call these instead of building `router.push` objects by
 * hand, so every route and its params live in one place.
 */

import { router } from 'expo-router';

/** Params accepted by the search screen. */
export interface SearchParams {
  /** Folder to search inside; omit for all storage. */
  root?: string;
  /** Query to prefill, e.g. ".pdf". */
  q?: string;
}

/**
 * Pushes the folder browser for a real (POSIX) folder.
 *
 * @param path - Absolute folder path.
 */
export function openFolder(path: string): void {
  router.push({ pathname: '/files/folder', params: { path } });
}

/**
 * Navigates to a folder, reusing an existing screen for it when one is already on the stack
 * (used by search results so repeated taps don't pile up screens).
 *
 * @param path - Absolute folder path.
 */
export function navigateToFolder(path: string): void {
  router.navigate({ pathname: '/files/folder', params: { path } });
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

/**
 * Pops back to a folder already on the Files stack (pushing it if it isn't there).
 *
 * @param path - Absolute folder path of the ancestor.
 * @param isFilesRoot - True when `path` is the Files tab's root folder, which has its own route.
 */
export function goBackToFolder(path: string, isFilesRoot: boolean): void {
  if (isFilesRoot) router.dismissTo('/files');
  else router.dismissTo({ pathname: '/files/folder', params: { path } });
}

/**
 * Opens the search screen.
 *
 * @param params - Optional folder scope and prefilled query.
 */
export function openSearch(params: SearchParams = {}): void {
  router.push({ pathname: '/search', params: { ...params } });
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

/** Closes the current screen. */
export function goBack(): void {
  router.back();
}
