import { ScrollView, StyleSheet } from 'react-native';

import { Chip } from '@/components/ui/Chip';
import { formatCount } from '@/lib/format';

import { ENTRY_FILTERS } from '../constants';
import type { EntryFilter, ViewOptions } from '../types';
import { visibleFilters } from '../utils/listing';
import { SortChip } from './SortChip';

const LABELS = Object.fromEntries(ENTRY_FILTERS.map((f) => [f.value, f.label])) as Record<EntryFilter, string>;

/** Props for `FolderFilterBar`. */
export interface FolderFilterBarProps {
  filter: EntryFilter;
  /** Matches per filter; types with none are hidden, so every chip shown has results. */
  counts: Record<EntryFilter, number>;
  onFilter: (filter: EntryFilter) => void;
  options: ViewOptions;
  onFlipOrder: () => void;
}

/**
 * Quick filter chips for this folder, one per file type it holds (All, Folders 3, Images 120,
 * Videos 8, Docs 4…), then the sort chip, in a horizontal scroller. A folder holding only one
 * type gets just the sort chip.
 */
export function FolderFilterBar({ filter, counts, onFilter, options, onFlipOrder }: FolderFilterBarProps) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroll} contentContainerStyle={styles.content}>
      {visibleFilters(counts).map((value) => (
        <Chip
          key={value}
          label={value === 'all' ? LABELS[value] : `${LABELS[value]} ${formatCount(counts[value])}`}
          accessibilityLabel={value === 'all' ? LABELS[value] : `${LABELS[value]}, ${formatCount(counts[value])}`}
          selected={filter === value}
          onPress={() => onFilter(value)}
        />
      ))}
      <SortChip options={options} onFlip={onFlipOrder} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // Bleeds to the screen edges so chips scroll under them; the content restores the gutter.
  scroll: { flexGrow: 0, marginHorizontal: -20 },
  content: { gap: 8, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 6 },
});
