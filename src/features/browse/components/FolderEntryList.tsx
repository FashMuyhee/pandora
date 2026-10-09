import { FlashList, type FlashListRef, type ListRenderItem } from '@shopify/flash-list';
import type { FileEntry } from 'pandora-core';
import { useCallback, useEffect, useRef, type ReactElement, type ReactNode } from 'react';
import { View, type ScrollViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { joinPath } from '@/lib/files';
import { useTheme } from '@/theme';

import type { Row } from '../types';
import { rowKey, rowType, spanHeaders } from '../utils/groupRows';
import { EntryRow } from './entries/EntryRow';
import { EntryTile } from './entries/EntryTile';
import { SectionHeader } from './entries/SectionHeader';

const NO_ROWS: Row[] = [];
// Sorting and filtering reorder whole folders. Anchoring the first visible row (FlashList's
// default) made the list jump to wherever that row landed, e.g. after View options.
const NO_ANCHOR = { disabled: true };

/** Props for `FolderEntryList`. */
export interface FolderEntryListProps {
  rows: Row[];
  /** 1 (list), 2 (gallery) or 3 (grid). */
  columns: number;
  /** Folder path for thumbnails; undefined for picker folders. */
  folderPath?: string;
  header: ReactElement;
  /** A state (loading, empty, error) shown instead of the rows. */
  body: ReactNode;
  /** True when `body` should line up with the title (everything but the skeleton). */
  insetBody: boolean;
  onOpen: (entry: FileEntry) => void;
  onLongPress: (entry: FileEntry) => void;
  /** Selection mode is on. */
  selecting: boolean;
  /** Selected entry names. */
  selected: ReadonlySet<string>;
  /** Scroll view renderer that reports the offset on the UI thread (collapsing header). */
  renderScrollComponent?: (props: ScrollViewProps) => ReactElement;
  /** Called when the list remounts (layout change), so scroll-linked state can reset. */
  onRemount?: () => void;
  /** Changes when sort, grouping or hidden files change; the list then starts again at the top. */
  orderKey?: string;
}

/**
 * Virtualised folder contents (FlashList) for every layout. Rows, tiles and section headers
 * recycle separately; the header scrolls with the list. Its scroll offset reaches the UI thread
 * through `renderScrollComponent`, for the collapsing header.
 */
export function FolderEntryList({ rows, columns, folderPath, header, body, insetBody, onOpen, onLongPress, renderScrollComponent, onRemount, orderKey, selecting, selected }: FolderEntryListProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  // Tiles carry their own 6 px padding, so the grid's gutter shrinks to keep edges aligned.
  const gutter = columns > 1 ? theme.space.gutter - 6 : theme.space.gutter;
  const inset = theme.space.gutter - gutter;
  const dockClearance = insets.bottom + theme.size.dockBottom + theme.size.dockHeight + 32;

  // Changing columns remounts the list at the top without a scroll event.
  useEffect(() => {
    onRemount?.();
  }, [columns, onRemount]);

  const list = useRef<FlashListRef<Row>>(null);
  useEffect(() => {
    list.current?.scrollToOffset({ offset: 0, animated: false });
  }, [orderKey]);

  const renderItem: ListRenderItem<Row> = useCallback(
    ({ item }) => {
      if (item.type === 'header') return <SectionHeader title={item.title} inset={inset} />;
      const path = folderPath ? joinPath(folderPath, item.entry.name) : undefined;
      const isSelected = selected.has(item.entry.name);
      const common = { entry: item.entry, path, onOpen, onLongPress, selecting, selected: isSelected };
      if (columns === 1) return <EntryRow {...common} />;
      return <EntryTile {...common} gallery={columns === 2} />;
    },
    [columns, folderPath, inset, onLongPress, onOpen, selecting, selected],
  );

  return (
    <FlashList
      ref={list}
      key={`cols-${columns}`}
      maintainVisibleContentPosition={NO_ANCHOR}
      renderScrollComponent={renderScrollComponent}
      scrollEventThrottle={16}
      data={body ? NO_ROWS : rows}
      keyExtractor={rowKey}
      numColumns={columns}
      getItemType={rowType}
      overrideItemLayout={spanHeaders}
      ListHeaderComponent={<View style={{ paddingHorizontal: inset }}>{header}</View>}
      // The skeleton sits where the rows will, so it skips the inset that lines text up with the title.
      ListFooterComponent={body ? <View style={{ paddingHorizontal: insetBody ? inset : 0 }}>{body}</View> : null}
      contentContainerStyle={{ paddingHorizontal: gutter, paddingBottom: dockClearance }}
      renderItem={renderItem}
      // Rows re-render when selection changes even though `data` didn't.
      extraData={selected}
    />
  );
}
