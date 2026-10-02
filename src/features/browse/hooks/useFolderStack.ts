import { createContext, use } from 'react';

import type { FolderStack } from '@/lib/navigation';

/** Stack the folder screens below live in; Files tab screens are the default. */
export const FolderStackContext = createContext<FolderStack>('files');

/**
 * @returns The stack the current folder screen lives in, so it opens child folders (and jumps to
 *   breadcrumbs) in that same stack.
 */
export function useFolderStack(): FolderStack {
  return use(FolderStackContext);
}
