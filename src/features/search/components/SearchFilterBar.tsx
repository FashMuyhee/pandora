import { ScrollView, StyleSheet } from 'react-native';

import { Chip } from '@/components/ui/Chip';

import { SEARCH_FILTERS } from '../constants';
import type { SearchFilterKey, SearchFilters } from '../types';

/** Props for `SearchFilterBar`. */
export interface SearchFilterBarProps {
  filters: SearchFilters;
  onToggle: (key: SearchFilterKey) => void;
  /** Show the "This folder" pill (search was opened from a folder). */
  canScopeToFolder: boolean;
}

/** Horizontally scrolling filter pills; each shows its "on" wording when active. */
export function SearchFilterBar({ filters, onToggle, canScopeToFolder }: SearchFilterBarProps) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroll} contentContainerStyle={styles.content}>
      {SEARCH_FILTERS.filter((f) => f.key !== 'loc' || canScopeToFolder).map((f) => (
        <Chip
          key={f.key}
          label={filters[f.key] ? f.on : f.off}
          leadingIcon={f.icon}
          selected={filters[f.key]}
          onPress={() => onToggle(f.key)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 0 },
  content: { gap: 8, paddingHorizontal: 20, paddingTop: 14, paddingBottom: 4 },
});
