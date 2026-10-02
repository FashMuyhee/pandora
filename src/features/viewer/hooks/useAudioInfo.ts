import { getStorageAccess, type AudioFileInfo } from 'pandora-core';
import { useEffect, useState } from 'react';

/**
 * Tags, stream details and cover art of an audio file, read natively.
 *
 * @param path - Absolute path, or undefined to read nothing.
 * @returns The info, or null while reading.
 */
export function useAudioInfo(path: string | undefined): AudioFileInfo | null {
  const [info, setInfo] = useState<{ path: string; info: AudioFileInfo } | null>(null);
  useEffect(() => {
    if (!path) return;
    let live = true;
    getStorageAccess()
      .audioInfo(path)
      .then((i) => live && setInfo({ path, info: i }))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [path]);
  return info && info.path === path ? info.info : null;
}
