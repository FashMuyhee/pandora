import { FlashList, type ListRenderItem } from '@shopify/flash-list';
import type { FileEntry } from 'pandora-core';
import { useCallback, useEffect, type ReactElement } from 'react';
import { View, type ScrollViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EntryTile } from '@/features/browse/components/entries/EntryTile';
import { SectionHeader } from '@/features/browse/components/entries/SectionHeader';
import { useTheme } from '@/theme';

import type { CategoryRow } from '../types';
import { CategoryFileRow } from './CategoryFileRow';

const rowKey = (row: CategoryRow) => row.key;
const rowType = (row: CategoryRow) => row.type;
const spanHeaders = (layout: { span?: number }, row: CategoryRow, _index: number, maxColumns: number) => {
  if (row.type === 'header') layout.span = maxColumns;
};

/** Props for `CategoryFileList`. */
export interface CategoryFileListProps {
  rows: CategoryRow[];
  /** 1 (list, with each file's location), 2 (gallery) or 3 (grid). */
  columns: number;
  /** Large title and chips; scrolls with the list and collapses into the top bar. */
  header: ReactElement;
  /** Scroll view renderer that reports the offset on the UI thread (collapsing header). */
  renderScrollComponent?: (props: ScrollViewProps) => ReactElement;
  /** Called when the list remounts (layout change), so scroll-linked state can reset. */
  onRemount?: () => void;
  /** Shown under the header when there are no rows (loading, nothing matches). */
  empty?: ReactElement;
  /** Tap and long-press, keyed by entry (stable across renders). */
  onOpen: (entry: FileEntry) => void;
  onLongPress: (entry: FileEntry) => void;
  selecting: boolean;
  /** Selected file paths. */
  selected: ReadonlySet<string>;
  /** Space under the last row (room for the selection bar). */
  bottomInset?: number;
}

/** Virtualised category files in every layout, with section headers when grouped. Its header collapses into the fixed top bar. */
export function CategoryFileList({ rows, columns, header, renderScrollComponent, onRemount, empty, onOpen, onLongPress, selecting, selected, bottomInset = 40 }: CategoryFileListProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  // Tiles carry their own 6 px padding, so the grid's gutter shrinks to keep edges aligned.
  const gutter = columns > 1 ? theme.space.gutter - 6 : theme.space.gutter;
  const inset = theme.space.gutter - gutter;

  // Changing columns remounts the list at the top without a scroll event.
  useEffect(() => {
    onRemount?.();
  }, [columns, onRemount]);

  const renderItem: ListRenderItem<CategoryRow> = useCallback(
    ({ item }) => {
      if (item.type === 'header') return <SectionHeader title={item.title} inset={inset} />;
      const isSelected = selected.has(item.item.path);
      if (columns === 1) return <CategoryFileRow item={item.item} onOpen={onOpen} onLongPress={onLongPress} selecting={selecting} selected={isSelected} />;
      const { entry } = item.item.hit;
      return (
        <EntryTile entry={entry} path={item.item.path} onOpen={onOpen} onLongPress={onLongPress} selecting={selecting} selected={isSelected} gallery={columns === 2} />
      );
    },
    [columns, inset, onOpen, onLongPress, selecting, selected],
  );

  return (
    <FlashList
      key={`cols-${columns}`}
      data={rows}
      keyExtractor={rowKey}
      renderScrollComponent={renderScrollComponent}
      scrollEventThrottle={16}
      numColumns={columns}
      getItemType={rowType}
      overrideItemLayout={spanHeaders}
      ListHeaderComponent={<View style={{ paddingHorizontal: inset }}>{header}</View>}
      ListEmptyComponent={empty ? <View style={{ paddingHorizontal: inset }}>{empty}</View> : null}
      contentContainerStyle={{ paddingHorizontal: gutter, paddingBottom: insets.bottom + bottomInset }}
      renderItem={renderItem}
      // Rows re-render when selection changes even though `data` didn't.
      extraData={selected}
    />
  );
}
