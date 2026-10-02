import { ScrollView, StyleSheet } from 'react-native';

import { Chip } from '@/components/ui/Chip';

import type { DuplicateKind } from '../types';

/** Props for `DuplicateKindChips`. */
export interface DuplicateKindChipsProps {
  kinds: { kind: DuplicateKind; count: number }[];
  /** Selected kind, or null for All. */
  kind: DuplicateKind | null;
  onKind: (kind: DuplicateKind | null) => void;
}

/** All, Photos 84, Videos 9… chips counting groups. Hidden when there is only one kind. */
export function DuplicateKindChips({ kinds, kind, onKind }: DuplicateKindChipsProps) {
  if (kinds.length < 2) return null;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroll} contentContainerStyle={styles.content}>
      <Chip label="All" selected={!kind} onPress={() => onKind(null)} />
      {kinds.map((k) => (
        <Chip key={k.kind} label={`${k.kind} ${k.count}`} selected={kind === k.kind} onPress={() => onKind(kind === k.kind ? null : k.kind)} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 0, marginHorizontal: -20 },
  content: { gap: 8, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 4 },
});
