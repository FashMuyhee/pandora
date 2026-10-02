import { FlashList, type ListRenderItem } from '@shopify/flash-list';
import { useCallback, type ReactElement } from 'react';
import { StyleSheet, View, type ScrollViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/ui/Text';

import type { TrashItem } from '../types';
import { TrashRow } from './TrashRow';

const keyOf = (item: TrashItem) => `${item.root}/${item.id}`;

/** Props for `TrashList`. */
export interface TrashListProps {
  items: TrashItem[];
  selected: ReadonlySet<string>;
  retentionDays: number;
  onPress: (item: TrashItem) => void;
  /** Title and storage card above the rows. */
  header: ReactElement;
  /** Shown instead of rows when the trash is empty. */
  empty: ReactElement;
  /** From `useCollapsingHeader`, so the title collapses with the scroll. */
  renderScrollComponent?: (props: ScrollViewProps) => ReactElement;
}

/** Virtualised list of trashed items under a "Recently deleted" heading. */
export function TrashList({ items, selected, retentionDays, onPress, header, empty, renderScrollComponent }: TrashListProps) {
  const insets = useSafeAreaInsets();
  const renderItem: ListRenderItem<TrashItem> = useCallback(
    ({ item }) => <TrashRow item={item} selected={selected.has(item.id)} retentionDays={retentionDays} onPress={onPress} />,
    [selected, retentionDays, onPress],
  );
  return (
    <FlashList
      data={items}
      keyExtractor={keyOf}
      renderItem={renderItem}
      extraData={selected}
      renderScrollComponent={renderScrollComponent}
      contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: insets.bottom + 120 }}
      ListHeaderComponent={
        <View>
          {header}
          {items.length > 0 && (
            <View style={styles.heading}>
              <Text variant="callout" style={styles.strong}>
                Recently deleted
              </Text>
              <Text variant="caption" tone="tertiary">
                Tap to select
              </Text>
            </View>
          )}
        </View>
      }
      ListEmptyComponent={empty}
    />
  );
}

const styles = StyleSheet.create({
  heading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: 20, paddingBottom: 4, paddingHorizontal: 8 },
  strong: { fontWeight: '600' },
});
