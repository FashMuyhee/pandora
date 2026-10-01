import type { FileEntry } from 'pandora-core';
import type { RefObject } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { Sheet, type SheetHandle } from '@/components/sheet/Sheet';
import { SheetFooterButtons } from '@/components/sheet/SheetFooterButtons';
import { SheetHeader } from '@/components/sheet/SheetHeader';
import { PhaseButton } from '@/components/ui/PhaseButton';

import { useBatchRenameForm } from '../../../hooks/useBatchRenameForm';
import { selectionDateRange, selectionNoun } from '../../../utils/selection';
import { BatchOptionsGroup } from './BatchOptionsGroup';
import { PatternField } from './PatternField';
import { RenamePreview } from './RenamePreview';
import { ThumbStack } from './ThumbStack';

/** Props for `BatchRenameSheet`. */
export interface BatchRenameSheetProps {
  ref: RefObject<SheetHandle | null>;
  /** Entries to rename (two or more); nothing renders while empty. */
  entries: FileEntry[];
  folderPath: string;
  /** "Internal / Download", shown under the title. */
  locationLabel: string;
  /** Folder name, used for the default pattern ("Download-{n:03}"). */
  folderName: string;
  existingNames: ReadonlySet<string>;
  /** Called after the batch, once the sheet starts closing. */
  onRenamed: (renamed: number, failed: number) => void;
}

/** Batch rename sheet (BatchRename artboard): pattern, numbering, find & replace, live preview. */
export function BatchRenameSheet({ ref, entries, folderPath, locationLabel, folderName, existingNames, onRenamed }: BatchRenameSheetProps) {
  const form = useBatchRenameForm({
    entries,
    folderPath,
    existingNames,
    defaultPattern: `${folderName}-{n:03}`,
    onRenamed: (renamed, failed) => {
      ref.current?.dismiss();
      onRenamed(renamed, failed);
    },
  });
  const n = entries.length;
  const noun = selectionNoun(entries);
  const range = selectionDateRange(entries);

  return (
    <Sheet ref={ref} onWillPresent={form.reset}>
      {n > 0 && (
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.body}>
          <SheetHeader
            title={`Rename ${n} ${noun}s`}
            subtitle={range ? `${locationLabel} · ${range}` : locationLabel}
            trailing={<ThumbStack entries={entries} folderPath={folderPath} />}
          />
          <PatternField pattern={form.options.pattern} onChange={form.setPattern} onToken={form.addToken} invalid={form.check.tone === 'bad'} />
          <BatchOptionsGroup
            options={form.options}
            onStep={form.step}
            onToggleFind={form.toggleFind}
            onFind={form.setFind}
            onReplace={form.setReplace}
          />
          <RenamePreview items={form.items} check={form.check} folderPath={folderPath} max={form.options.findEnabled ? 3 : 4} />
          <SheetFooterButtons onCancel={() => ref.current?.dismiss()}>
            <PhaseButton phase={form.phase} labels={[`Rename ${n}`, 'Renaming…', `Renamed ${n}`]} disabled={form.check.tone !== 'ok'} onPress={form.submit} />
          </SheetFooterButtons>
        </ScrollView>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  body: { gap: 14 },
});
