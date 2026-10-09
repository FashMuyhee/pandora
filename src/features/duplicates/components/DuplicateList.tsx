import { FlashList, type ListRenderItem } from '@shopify/flash-list';
import { useCallback, type ReactElement } from 'react';
import type { ScrollViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { KeepChoice, ReviewGroup } from '../types';
import { DuplicateGroupCard } from './DuplicateGroupCard';

const keyOf = (g: ReviewGroup) => g.sha256;

/** Props for `DuplicateList`. */
export interface DuplicateListProps {
  groups: ReviewGroup[];
  /** The choice in force for a group (a stale kept path falls back to the suggested copy). */
  keepOf: (group: ReviewGroup) => KeepChoice;
  onKeep: (sha256: string, path: string) => void;
  onToggleKeepAll: (sha256: string, best: string) => void;
  /** Title, chips and scan status; collapses into the top bar. */
  header: ReactElement;
  /** Scroll view renderer reporting the offset on the UI thread (collapsing header). */
  renderScrollComponent?: (props: ScrollViewProps) => ReactElement;
  /** Room under the last group for the bottom bar. */
  bottomInset: number;
}

/** Virtualised duplicate groups under the collapsing header. */
export function DuplicateList({ groups, keepOf, onKeep, onToggleKeepAll, header, renderScrollComponent, bottomInset }: DuplicateListProps) {
  const insets = useSafeAreaInsets();
  const renderItem: ListRenderItem<ReviewGroup> = useCallback(
    ({ item }) => <DuplicateGroupCard group={item} keep={keepOf(item)} onKeep={onKeep} onToggleKeepAll={onToggleKeepAll} />,
    [keepOf, onKeep, onToggleKeepAll],
  );
  return (
    <FlashList
      data={groups}
      keyExtractor={keyOf}
      renderItem={renderItem}
      renderScrollComponent={renderScrollComponent}
      scrollEventThrottle={16}
      ListHeaderComponent={header}
      contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + bottomInset }}
    />
  );
}
