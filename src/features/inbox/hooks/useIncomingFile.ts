import { getInbox } from 'pandora-core';
import { useEffect, useState } from 'react';

/** Where a received file stands while it is made readable. */
export type IncomingFileState = { status: 'loading' } | { status: 'ready'; path: string } | { status: 'failed' };

/**
 * Gets a path the viewers can open for a file another app sent by URI only (its real path, or a
 * copy in the cache), off the JS thread.
 *
 * @param uri - content:// or file:// URI as received.
 * @param name - Display name; the copy keeps it so the right viewer opens.
 * @returns The state: loading, ready with `path`, or failed.
 */
export function useIncomingFile(uri: string, name: string): IncomingFileState {
  // Keyed by URI, so a different file shows "loading" instead of the previous one's result.
  const [result, setResult] = useState<{ uri: string; path: string } | null>(null);
  useEffect(() => {
    let live = true;
    getInbox()
      .openablePath(uri, name)
      .catch(() => '')
      .then((path) => live && setResult({ uri, path }));
    return () => {
      live = false;
    };
  }, [uri, name]);
  if (result?.uri !== uri) return { status: 'loading' };
  return result.path ? { status: 'ready', path: result.path } : { status: 'failed' };
}
