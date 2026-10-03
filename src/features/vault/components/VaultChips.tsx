import { ScrollView, StyleSheet } from 'react-native';

import { Chip } from '@/components/ui/Chip';

import { VAULT_FILTERS, type VaultFilter } from '../constants';

/** Props for `VaultChips`. */
export interface VaultChipsProps {
  value: VaultFilter;
  counts: Record<VaultFilter, number>;
  onChange: (filter: VaultFilter) => void;
}

/** All / Photos / Videos / Docs, with counts. */
export function VaultChips({ value, counts, onChange }: VaultChipsProps) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {VAULT_FILTERS.map((f) => (
        <Chip key={f.key} label={f.key === 'all' ? f.label : `${f.label} ${counts[f.key]}`} selected={value === f.key} onPress={() => onChange(f.key)} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: 8, paddingVertical: 10 },
});
