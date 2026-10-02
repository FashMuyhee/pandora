import type { RefObject } from 'react';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Sheet, type SheetHandle } from '@/components/sheet/Sheet';
import { Button } from '@/components/ui/Button';
import { Group } from '@/components/ui/Group';
import { Segmented } from '@/components/ui/Segmented';
import { SwitchRow } from '@/components/ui/SwitchRow';
import { ORDER_LABELS, SORT_KEYS, SORT_LABELS } from '@/features/browse/constants';
import { ChipChoice } from '@/features/browse/components/sheets/ChipChoice';
import { LayoutPicker } from '@/features/browse/components/sheets/LayoutPicker';
import { OptionSection } from '@/features/browse/components/sheets/OptionSection';
import { SheetTitle } from '@/features/browse/components/sheets/SheetTitle';
import { plural } from '@/lib/format';

import { CATEGORY_GROUPS } from '../constants';
import type { CategoryView } from '../types';

const SORT_OPTIONS = SORT_KEYS.map((value) => ({ value, label: SORT_LABELS[value] }));

/** Props for `CategoryViewSheet`. */
export interface CategoryViewSheetProps {
  ref: RefObject<SheetHandle | null>;
  title: string;
  /** Singular noun for the subtitle count ("video"). */
  noun: string;
  count: number;
  /** What the chips (and "group by source") sort files into: location or type. */
  chips: 'location' | 'type';
  /** Saved view; seeds the draft each time the sheet opens. */
  view: CategoryView;
  onApply: (view: CategoryView) => void;
}

/** View options for a category: layout, sort, order, group by (incl. location) and hidden files. Draft until Done. */
export function CategoryViewSheet({ ref, title, noun, count, chips, view, onApply }: CategoryViewSheetProps) {
  const [draft, setDraft] = useState(view);
  const set = (patch: Partial<CategoryView>) => setDraft((d) => ({ ...d, ...patch }));
  const [first, second] = ORDER_LABELS[draft.sort];

  const done = () => {
    onApply(draft);
    ref.current?.dismiss();
  };

  return (
    <Sheet ref={ref} onWillPresent={() => setDraft(view)}>
      <View style={styles.body}>
        <SheetTitle title="View options" subtitle={`${title} · ${plural(count, noun)}`} />
        <OptionSection label="Layout">
          <LayoutPicker value={draft.layout} onChange={(layout) => set({ layout })} />
        </OptionSection>
        <OptionSection label="Sort by">
          <ChipChoice options={SORT_OPTIONS} value={draft.sort} onChange={(sort) => set({ sort })} />
        </OptionSection>
        <OptionSection label="Order">
          <Segmented
            accessibilityLabel="Order"
            value={draft.order}
            onChange={(order) => set({ order })}
            options={[
              { value: 'a', label: first },
              { value: 'b', label: second },
            ]}
          />
        </OptionSection>
        <OptionSection label="Group by">
          <ChipChoice options={chips === 'type' ? CATEGORY_GROUPS.map((g) => (g.value === 'source' ? { ...g, label: 'Type' } : g)) : CATEGORY_GROUPS} value={draft.group} onChange={(group) => set({ group })} />
        </OptionSection>
        <Group bordered={false}>
          <SwitchRow
            title="Show files in hidden folders"
            subtitle="WhatsApp statuses, .thumbnails and other app caches"
            value={draft.showHidden}
            onChange={(showHidden) => set({ showHidden })}
            last
          />
        </Group>
        <Button label="Done" onPress={done} />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  body: { gap: 18 },
});
