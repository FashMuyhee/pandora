import type { FileEntry } from 'pandora-core';
import { useCallback, useMemo, useState, type RefObject } from 'react';

import { useToast } from '@/components/feedback/useToast';
import type { SheetHandle } from '@/components/sheet/Sheet';
import { useFavourite } from '@/features/favourites/hooks/useFavourite';
import { moveToTrash } from '@/features/trash/services/trashService';
import { joinPath } from '@/lib/files';
import { goBack } from '@/lib/navigation';

import { openWithOtherApp, shareWithOtherApp } from '../services/openFile';
import { imageChips, type ImageSize } from '../utils/imageChips';
import { useFolderSiblings } from './useFolderSiblings';

/**
 * State and actions for the image viewer (Viewer artboard).
 *
 * @param path - Absolute path of the picture that was opened.
 * @param infoSheet - Ref of the details sheet, presented by `showDetails`.
 * @returns
 * - `folder`, `images` (pictures still present), `index` / `setIndex` (current page),
 *   `listKey` (changes when the folder listing lands, to re-seat the pager), `current`, `currentPath`.
 * - `chrome` / `toggleChrome`: whether the bars are shown.
 * - `chips`, `onImageSize(name, size)`: info chips, fed by decoded sizes.
 * - `favourite` / `toggleFavourite()`: the heart for the current picture.
 * - `share()`, `openWith()`, `trash()`, `showDetails()`, `toast` (message or null).
 */
export function useImageViewer(path: string, infoSheet: RefObject<SheetHandle | null>) {
  const { folder, items: listed, start } = useFolderSiblings(path, 'image');
  const [trashed, setTrashed] = useState<ReadonlySet<string>>(new Set());
  const images = useMemo(() => listed.filter((e) => !trashed.has(e.name)), [listed, trashed]);
  const listKey = `${listed.length}:${start}`;

  // Re-seat on the opened picture whenever the listing changes.
  const [page, setPage] = useState({ key: listKey, index: start });
  const index = page.key === listKey ? Math.min(page.index, Math.max(images.length - 1, 0)) : start;
  const setIndex = useCallback((i: number) => setPage({ key: listKey, index: i }), [listKey]);

  const current: FileEntry | undefined = images[index];
  const currentPath = current ? joinPath(folder, current.name) : path;

  const [chrome, setChrome] = useState(true);
  const toggleChrome = useCallback(() => setChrome((c) => !c), []);

  const [sizes, setSizes] = useState<Record<string, ImageSize>>({});
  const onImageSize = useCallback((name: string, size: ImageSize) => {
    setSizes((prev) => (prev[name]?.width === size.width && prev[name]?.height === size.height ? prev : { ...prev, [name]: size }));
  }, []);
  const chips = current ? imageChips(current, sizes[current.name] ?? null) : [];

  const toast = useToast();
  const fav = useFavourite(current ? currentPath : undefined);

  const share = () => {
    if (!shareWithOtherApp(currentPath)) toast.show("Couldn't share this file");
  };

  const openWith = () => {
    if (!openWithOtherApp(currentPath)) toast.show("Couldn't open this file in another app");
  };

  const trash = async () => {
    if (!current) return;
    const { moved } = await moveToTrash([currentPath]);
    if (moved.length === 0) {
      toast.show("Couldn't move to Trash");
      return;
    }
    if (images.length <= 1) {
      goBack();
      return;
    }
    setTrashed((prev) => new Set(prev).add(current.name));
    // The next picture slides into this slot; past the end, step back one.
    if (index >= images.length - 1) setIndex(index - 1);
    toast.show('Moved to Trash');
  };

  const showDetails = () => infoSheet.current?.present();

  return {
    folder,
    images,
    index,
    setIndex,
    listKey,
    current,
    currentPath,
    chrome,
    toggleChrome,
    chips,
    onImageSize,
    favourite: fav.favourite,
    toggleFavourite: fav.toggle,
    share,
    openWith,
    trash,
    showDetails,
    toast: toast.message,
  };
}
