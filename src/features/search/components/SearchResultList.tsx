import { FlashList, type ListRenderItem } from '@shopify/flash-list';
import { useCallback, type ReactElement } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { ResultRow, SearchGroup } from '../types';
import { GroupHeader } from './GroupHeader';
import { HitRow } from './HitRow';

const rowKey = (row: ResultRow) => row.key;
const rowType = (row: ResultRow) => row.type;

/** Props for `SearchResultList`. */
export interface SearchResultListProps {
  rows: ResultRow[];
  /** Query to highlight in result names. */
  highlight: string;
  onToggleGroup: (group: SearchGroup) => void;
  header: ReactElement;
  footer: ReactElement;
}

/** Virtualised search results: group headers and hit rows. */
export function SearchResultList({ rows, highlight, onToggleGroup, header, footer }: SearchResultListProps) {
  const insets = useSafeAreaInsets();
  const renderItem: ListRenderItem<ResultRow> = useCallback(
    ({ item }) =>
      item.type === 'group' ? (
        <GroupHeader group={item.group} count={item.count} expanded={item.expanded} onToggle={onToggleGroup} />
      ) : (
        <HitRow hit={item.hit} query={highlight} />
      ),
    [highlight, onToggleGroup],
  );
  return (
    <FlashList
      data={rows}
      keyExtractor={rowKey}
      getItemType={rowType}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 40 }}
      ListHeaderComponent={header}
      renderItem={renderItem}
      ListFooterComponent={footer}
    />
  );
}
