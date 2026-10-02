/** Small synchronous file facts for viewer headers. */

import { File } from 'expo-file-system';

/**
 * Size of a file in bytes.
 *
 * @param path - Absolute path.
 * @returns The size, or 0 when it can't be read.
 */
export function fileSize(path: string): number {
  try {
    return new File(`file://${path}`).size;
  } catch {
    return 0;
  }
}
