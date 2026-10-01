import type { RefObject } from 'react';
import { StyleSheet, View } from 'react-native';

import { Sheet, type SheetHandle } from '@/components/sheet/Sheet';
import { Button } from '@/components/ui/Button';
import { Group } from '@/components/ui/Group';
import { Segmented } from '@/components/ui/Segmented';
import { SwitchRow } from '@/components/ui/SwitchRow';
import { plural } from '@/lib/format';

import { GROUPS, ORDER_LABELS, SORT_KEYS, SORT_LABELS } from '../../constants';
import { useViewDraft } from '../../hooks/useViewDraft';
import type { ViewOptions } from '../../types';
import { ChipChoice } from './ChipChoice';
import { LayoutPicker } from './LayoutPicker';
import { OptionSection } from './OptionSection';
import { SheetTitle } from './SheetTitle';

const SORT_OPTIONS = SORT_KEYS.map((value) => ({ value, label: SORT_LABELS[value] }));

/** Props for `ViewOptionsSheet`. */
export interface ViewOptionsSheetProps {
  ref: RefObject<SheetHandle | null>;
  folderName: string;
  itemCount: number;
  /** Saved view, used to seed the draft each time the sheet opens. */
  options: ViewOptions;
  perFolder: boolean;
  /** Saves the draft; `perFolder` picks this folder only vs the default view. */
  onApply: (options: ViewOptions, perFolder: boolean) => void;
}

/**
 * View options (ViewOptions.dc.html): layout, sort, sort-aware order, group by and toggles.
 * Edits are a draft until Done; dismissing discards them.
 */
export function ViewOptionsSheet({ ref, folderName, itemCount, options, perFolder, onApply }: ViewOptionsSheetProps) {
  const { draft, set, onlyHere, setOnlyHere, reset } = useViewDraft(options, perFolder);
  const [first, second] = ORDER_LABELS[draft.sort];

  const done = () => {
    onApply(draft, onlyHere);
    ref.current?.dismiss();
  };

  return (
    <Sheet ref={ref} onWillPresent={reset}>
      <View style={styles.body}>
        <SheetTitle title="View options" subtitle={`${folderName} · ${plural(itemCount, 'item')}`} />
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
          <ChipChoice options={GROUPS} value={draft.group} onChange={(group) => set({ group })} />
        </OptionSection>
        <Group bordered={false}>
          <SwitchRow title="Folders first" value={draft.foldersFirst} onChange={(foldersFirst) => set({ foldersFirst })} />
          <SwitchRow
            title="Show hidden files"
            subtitle="Dot files like .nomedia and .thumbnails"
            value={draft.showHidden}
            onChange={(showHidden) => set({ showHidden })}
          />
          <SwitchRow
            title="Apply to this folder only"
            subtitle={onlyHere ? 'Other folders keep your default view' : 'Becomes the default for every folder'}
            value={onlyHere}
            onChange={setOnlyHere}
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
