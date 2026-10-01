import type { FileEntry } from 'pandora-core';
import { useRef, type RefObject } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Sheet, type SheetHandle } from '@/components/sheet/Sheet';
import { SheetFooterButtons } from '@/components/sheet/SheetFooterButtons';
import { SheetHeader } from '@/components/sheet/SheetHeader';
import { Group } from '@/components/ui/Group';
import { PhaseButton } from '@/components/ui/PhaseButton';
import { SwitchRow } from '@/components/ui/SwitchRow';
import { Text } from '@/components/ui/Text';
import { ValidationHint } from '@/components/ui/ValidationHint';
import { joinPath } from '@/lib/files';

import { useRenameForm } from '../../../hooks/useRenameForm';
import { selectionMeta } from '../../../utils/selection';
import { EntryThumb } from '../../entries/EntryThumb';
import { ExtensionNote } from './ExtensionNote';
import { RENAME_LABEL_ID, RenameField } from './RenameField';

/** Props for `RenameSheet`. */
export interface RenameSheetProps {
  ref: RefObject<SheetHandle | null>;
  /** Entry to rename; nothing renders while null. */
  entry: FileEntry | null;
  folderPath: string;
  existingNames: ReadonlySet<string>;
  /** Called after a successful rename, once the sheet starts closing. */
  onRenamed: (newName: string) => void;
}

/** Rename sheet (Rename artboard): name with a locked extension, live validation, warnings. */
export function RenameSheet({ ref, entry, folderPath, existingNames, onRenamed }: RenameSheetProps) {
  const input = useRef<TextInput>(null);
  const form = useRenameForm({
    entry,
    folderPath,
    existingNames,
    onRenamed: (name) => {
      ref.current?.dismiss();
      onRenamed(name);
    },
  });

  return (
    <Sheet ref={ref} onWillPresent={form.reset} onDidPresent={() => input.current?.focus()}>
      {entry && (
        <View style={styles.body}>
          <SheetHeader
            title="Rename"
            subtitle={selectionMeta([entry])}
            monoSubtitle
            leading={<EntryThumb entry={entry} path={joinPath(folderPath, entry.name)} size={48} radius={14} />}
          />
          <View style={styles.field}>
            <View style={styles.labelRow}>
              <Text variant="callout" tone="secondary" nativeID={RENAME_LABEL_ID}>
                Name
              </Text>
              <Text variant="mono" tone="tertiary">
                {form.candidate.length}/255
              </Text>
            </View>
            <RenameField
              ref={input}
              value={form.value}
              onChange={form.setValue}
              onSubmit={form.submit}
              lockedExt={form.locked ? form.originalExt : ''}
              invalid={form.check.tone === 'bad'}
            />
            <ValidationHint tone={form.check.tone} message={form.check.message} />
          </View>
          {form.warning && <ExtensionNote warning={form.warning} />}
          {form.hasExt && (
            <Group bordered={false}>
              <SwitchRow
                title={`Keep extension .${form.originalExt}`}
                subtitle="Turn off to edit the extension too"
                value={form.locked}
                onChange={form.toggleLock}
                last
              />
            </Group>
          )}
          <SheetFooterButtons onCancel={() => ref.current?.dismiss()}>
            <PhaseButton phase={form.phase} labels={['Rename', 'Renaming…', 'Renamed']} disabled={form.check.tone !== 'ok'} onPress={form.submit} />
          </SheetFooterButtons>
        </View>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  body: { gap: 16 },
  field: { gap: 8 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
});
