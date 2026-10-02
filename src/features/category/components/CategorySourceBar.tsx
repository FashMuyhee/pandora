import { ScrollView, StyleSheet } from 'react-native';

import { Chip } from '@/components/ui/Chip';
import { SortChip } from '@/features/browse/components/SortChip';
import { formatCount } from '@/lib/format';

import type { CategoryView, SourceCount } from '../types';

/** Props for `CategorySourceBar`. */
export interface CategorySourceBarProps {
  sources: SourceCount[];
  /** Selected location, or null for All. */
  source: string | null;
  onSource: (source: string | null) => void;
  view: CategoryView;
  onFlipOrder: () => void;
}

/**
 * Sort chip, then location chips (All, Camera 70, WhatsApp 2,371…) busiest first, in a
 * horizontal scroller. Location chips only appear when files come from more than one place.
 */
export function CategorySourceBar({ sources, source, onSource, view, onFlipOrder }: CategorySourceBarProps) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroll} contentContainerStyle={styles.content}>
      <SortChip options={view} onFlip={onFlipOrder} />
      {sources.length > 1 && (
        <>
          <Chip label="All" selected={!source} onPress={() => onSource(null)} />
          {sources.map((s) => (
            <Chip
              key={s.source}
              label={`${s.source} ${formatCount(s.count)}`}
              accessibilityLabel={`${s.source}, ${formatCount(s.count)}`}
              selected={source === s.source}
              onPress={() => onSource(source === s.source ? null : s.source)}
            />
          ))}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // Bleeds to the screen edges so chips scroll under them; the content restores the gutter.
  scroll: { flexGrow: 0, marginHorizontal: -20 },
  content: { gap: 8, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 6 },
});
