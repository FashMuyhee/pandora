import type { FileEntry } from 'pandora-core';
import type { RefObject } from 'react';
import { StyleSheet, View } from 'react-native';

import { Sheet, type SheetHandle } from '@/components/sheet/Sheet';
import { SheetHeader } from '@/components/sheet/SheetHeader';
import { useDeferredSheetAction } from '@/components/sheet/useDeferredSheetAction';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { selectionMeta } from '@/features/browse/utils/selection';
import { plural } from '@/lib/format';

import { useTagsForm } from '../hooks/useTagsForm';
import { TagChip } from './TagChip';
import { TagCreator } from './TagCreator';

/** Props for `TagsSheet`. */
export interface TagsSheetProps {
  ref: RefObject<SheetHandle | null>;
  /** Items being tagged, with their paths; nothing renders while empty. */
  items: { entry: FileEntry; path: string }[];
  /** Runs once the sheet has closed after Done (e.g. end selection, like other operations). */
  onDone?: () => void;
}

/** Tags sheet (Tags artboard): apply tags to every chosen item, create new ones. Saves as you go. */
export function TagsSheet({ ref, items, onDone }: TagsSheetProps) {
  const paths = items.map((i) => i.path);
  const form = useTagsForm(paths);
  const deferred = useDeferredSheetAction(ref);
  const n = items.length;
  return (
    <Sheet ref={ref} onWillPresent={form.reset} onDidDismiss={deferred.onDidDismiss}>
      {n > 0 && (
        <View style={styles.body}>
          <SheetHeader title="Tags" subtitle={`${selectionMeta(items.map((i) => i.entry))} · ${form.appliedToAll} on all`} monoSubtitle />
          <View style={styles.section}>
            <View style={styles.labelRow}>
              <Text variant="callout" tone="secondary">
                Your tags
              </Text>
              <Text variant="caption" tone="tertiary">
                {n === 1 ? 'Tap to add or remove' : `Tap to apply to all ${n}`}
              </Text>
            </View>
            <View style={styles.chips}>
              {form.tags.map((t) => (
                <TagChip key={t.id} name={t.name} color={t.color} state={t.state} count={t.count} total={n} onPress={() => form.toggle(t.id)} />
              ))}
            </View>
          </View>
          <TagCreator name={form.name} onName={form.setName} color={form.color} onColor={form.setColor} problem={form.problem} onCreate={form.create} />
          <Button label={`Done · ${plural(n, 'item')}`} onPress={() => deferred.run(() => onDone?.())} />
        </View>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  body: { gap: 18 },
  section: { gap: 10 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
