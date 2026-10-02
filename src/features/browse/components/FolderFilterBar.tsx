import { StyleSheet, View } from 'react-native';

import { Chip } from '@/components/ui/Chip';

import { ENTRY_FILTERS } from '../constants';
import type { EntryFilter, ViewOptions } from '../types';
import { SortChip } from './SortChip';

/** Props for `FolderFilterBar`. */
export interface FolderFilterBarProps {
  filter: EntryFilter;
  /** Matches per filter; filters with none are hidden, so every chip shown has results. */
  counts: Record<EntryFilter, number>;
  onFilter: (filter: EntryFilter) => void;
  options: ViewOptions;
  onFlipOrder: () => void;
}

/**
 * Quick filter chips (All, Images, Docs) for the files in this folder, followed by the sort chip.
 * Images and Docs only appear when the folder has some (with their count); All only appears
 * next to them.
 */
export function FolderFilterBar({ filter, counts, onFilter, options, onFlipOrder }: FolderFilterBarProps) {
  const shown = ENTRY_FILTERS.filter((f) => f.value !== 'all' && counts[f.value] > 0);
  const chips = shown.length > 0 ? [ENTRY_FILTERS[0]!, ...shown] : [];
  return (
    <View style={styles.row}>
      {chips.map((f) => (
        <Chip
          key={f.value}
          label={f.value === 'all' ? f.label : `${f.label} ${counts[f.value]}`}
          accessibilityLabel={f.value === 'all' ? f.label : `${f.label}, ${counts[f.value]}`}
          selected={filter === f.value}
          onPress={() => onFilter(f.value)}
        />
      ))}
      <SortChip options={options} onFlip={onFlipOrder} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, paddingTop: 16, paddingBottom: 6 },
});
