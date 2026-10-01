import type { CategoryScan } from 'pandora-core';
import { StyleSheet, View } from 'react-native';

import { formatCount } from '@/lib/format';
import { openSearch } from '@/lib/navigation';
import { useTheme } from '@/theme';

import { QUICK_FILTERS } from '../constants';
import { QuickChip } from './QuickChip';

/** Props for `QuickFilters`. */
export interface QuickFiltersProps {
  scan: CategoryScan | null;
  /** Opens a folder under internal storage by name. */
  onOpenFolder: (name: string) => void;
}

/** Row of quick chips: Downloads opens its folder; the others run an extension search. */
export function QuickFilters({ scan, onOpenFolder }: QuickFiltersProps) {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      {QUICK_FILTERS.map((f) => (
        <QuickChip
          key={f.label}
          label={f.label}
          icon={f.icon}
          color={f.color(theme)}
          count={scan && f.countOf ? formatCount(scan[f.countOf].files) : undefined}
          onPress={() => ('folder' in f.target ? onOpenFolder(f.target.folder) : openSearch({ q: f.target.query }))}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
