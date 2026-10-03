import { Image } from 'expo-image';
import { useFocusEffect } from 'expo-router';
import { getStorageAccess, type CacheUsage } from 'pandora-core';
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';

import { DEFAULT_VIEW_OPTIONS } from '@/features/browse/constants';
import type { ViewOptions } from '@/features/browse/types';
import { DEFAULT_RETENTION_DAYS } from '@/features/trash/constants';
import { listAll } from '@/features/trash/services/trashService';
import { keys, usePersisted } from '@/lib/store';

import { readFilesSettings, subscribeFilesSettings, updateFilesSettings } from '../services/filesSettings';

/**
 * Files & trash settings (FilesSettings artboard): trash switches and auto-empty period, the
 * default folder view (hidden files, folders first, sort), and the thumbnail cache.
 *
 * @returns Current values, setters, the trash summary and cache actions.
 */
export function useFilesSettingsPage() {
  const files = useSyncExternalStore(subscribeFilesSettings, readFilesSettings);
  const [retention, setRetention] = usePersisted<number>(keys.trashRetention, DEFAULT_RETENTION_DAYS);
  const [savedView, setSavedView] = usePersisted<Partial<ViewOptions>>(keys.viewDefault, {});
  const view = { ...DEFAULT_VIEW_OPTIONS, ...savedView };
  const [trash, setTrash] = useState<{ count: number; bytes: number } | null>(null);
  const [cache, setCache] = useState<CacheUsage | null>(null);
  const [freed, setFreed] = useState<number | null>(null);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      listAll()
        .then((items) => alive && setTrash({ count: items.length, bytes: items.reduce((n, i) => n + i.size, 0) }))
        .catch(() => {});
      return () => {
        alive = false;
      };
    }, []),
  );

  useEffect(() => {
    getStorageAccess()
      .thumbnailCache()
      .then(setCache)
      .catch(() => setCache({ bytes: 0, files: 0 }));
  }, []);

  const clearCache = async () => {
    const native = await getStorageAccess()
      .clearThumbnailCache()
      .catch(() => 0);
    await Image.clearDiskCache().catch(() => false);
    setFreed(native);
    setCache({ bytes: 0, files: 0 });
  };

  const setView = (patch: Partial<ViewOptions>) => setSavedView((v) => ({ ...v, ...patch }));

  return {
    files,
    setFiles: updateFilesSettings,
    retention,
    setRetention,
    view,
    // A new sort starts in its natural order (A→Z, newest, largest).
    setSort: (sort: ViewOptions['sort']) => setView({ sort, order: 'a' }),
    setShowHidden: (showHidden: boolean) => setView({ showHidden }),
    setFoldersFirst: (foldersFirst: boolean) => setView({ foldersFirst }),
    trash,
    cache,
    freed,
    clearCache,
  };
}
