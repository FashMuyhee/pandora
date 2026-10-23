import type { FileEntry } from 'pandora-core';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

import { joinPath } from '@/lib/files';

import { fileUri } from '@/lib/fileUri';
import type { ImageSize } from '../utils/imageChips';
import { ZoomableImage } from './ZoomableImage';

/** Props for `ImagePager`. */
export interface ImagePagerProps {
  folder: string;
  images: FileEntry[];
  /** Page on screen; changing it from outside (thumbnail strip, delete) scrolls there. */
  index: number;
  onIndexChange: (index: number) => void;
  onTap: () => void;
  onImageSize: (name: string, size: ImageSize) => void;
}

/** Full-screen horizontal pager of zoomable pictures. Swiping is off while a picture is zoomed. */
export function ImagePager({ folder, images, index, onIndexChange, onTap, onImageSize }: ImagePagerProps) {
  const { width, height } = useWindowDimensions();
  const list = useRef<FlatList<FileEntry>>(null);
  const [zoomed, setZoomed] = useState(false);
  // The page the list itself is on, so outside index changes can be told apart from swipes.
  const shown = useRef(index);

  useEffect(() => {
    if (index === shown.current) return;
    shown.current = index;
    setZoomed(false);
    list.current?.scrollToIndex({ index, animated: false });
  }, [index]);

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const page = Math.round(e.nativeEvent.contentOffset.x / width);
    if (page === shown.current) return;
    shown.current = page;
    setZoomed(false);
    onIndexChange(page);
  };

  const renderItem = useCallback(
    ({ item, index: i }: { item: FileEntry; index: number }) => (
      <ZoomableImage
        uri={fileUri(joinPath(folder, item.name))}
        name={item.name}
        width={width}
        height={height}
        active={i === index}
        zoomed={zoomed && i === index}
        onTap={onTap}
        onZoomChange={setZoomed}
        // Passed as is (not wrapped per page), so pages that didn't change skip re-rendering on swipe.
        onSize={onImageSize}
      />
    ),
    [folder, width, height, index, zoomed, onTap, onImageSize],
  );

  return (
    <FlatList
      ref={list}
      data={images}
      keyExtractor={(e) => e.name}
      renderItem={renderItem}
      horizontal
      pagingEnabled
      scrollEnabled={!zoomed}
      showsHorizontalScrollIndicator={false}
      initialScrollIndex={index}
      getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
      onMomentumScrollEnd={onScrollEnd}
      windowSize={3}
      initialNumToRender={1}
      maxToRenderPerBatch={2}
    />
  );
}
