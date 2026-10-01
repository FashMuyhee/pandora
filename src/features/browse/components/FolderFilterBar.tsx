import { StyleSheet, View } from 'react-native';

import { Chip } from '@/components/ui/Chip';

import { ENTRY_FILTERS } from '../constants';
import type { EntryFilter, ViewOptions } from '../types';
import { SortChip } from './SortChip';

/** Props for `FolderFilterBar`. */
export interface FolderFilterBarProps {
  filter: EntryFilter;
  onFilter: (filter: EntryFilter) => void;
  options: ViewOptions;
  onFlipOrder: () => void;
}

/** Row of quick filter chips (All, Images, Docs) followed by the sort chip. */
export function FolderFilterBar({ filter, onFilter, options, onFlipOrder }: FolderFilterBarProps) {
  return (
    <View style={styles.row}>
      {ENTRY_FILTERS.map((f) => (
        <Chip key={f.value} label={f.label} selected={filter === f.value} onPress={() => onFilter(f.value)} />
      ))}
      <SortChip options={options} onFlip={onFlipOrder} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, paddingTop: 16, paddingBottom: 6 },
});
