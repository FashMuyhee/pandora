import { useRef, type RefObject } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Sheet, type SheetHandle } from '@/components/sheet/Sheet';
import { Button } from '@/components/ui/Button';
import { Segmented } from '@/components/ui/Segmented';
import { Text } from '@/components/ui/Text';

import { useNewItemForm } from '../../hooks/useNewItemForm';
import type { NewKind } from '../../types';
import { NAME_LABEL_ID, NameField } from './NameField';
import { NameHint } from './NameHint';
import { SheetTitle } from './SheetTitle';

const KIND_OPTIONS: { value: NewKind; label: string }[] = [
  { value: 'folder', label: 'Folder' },
  { value: 'file', label: 'Text file' },
];

/** Props for `NewItemSheet`. */
export interface NewItemSheetProps {
  ref: RefObject<SheetHandle | null>;
  /** Absolute folder path the item is created in. */
  parentPath: string;
  /** Where it's created, e.g. "Internal / Download". */
  locationLabel: string;
  existingNames: Set<string>;
  kind: NewKind;
  onKindChange: (kind: NewKind) => void;
  /** Called after a successful create with the final name. */
  onCreated: (name: string) => void;
}

/** New folder / New file sheet (NewFolder.dc.html) with live name validation. */
export function NewItemSheet({ ref, parentPath, locationLabel, existingNames, kind, onKindChange, onCreated }: NewItemSheetProps) {
  const input = useRef<TextInput>(null);
  const form = useNewItemForm({ parentPath, existingNames, kind, onCreated });
  const submit = () => {
    if (form.create()) ref.current?.dismiss();
  };

  return (
    <Sheet ref={ref} onWillPresent={form.reset} onDidPresent={() => input.current?.focus()}>
      <View style={styles.body}>
        <SheetTitle title={kind === 'folder' ? 'New folder' : 'New file'} subtitle={`In ${locationLabel}`} />
        <Segmented
          accessibilityLabel="What to create"
          value={kind}
          onChange={(k) => {
            form.clearError();
            onKindChange(k);
          }}
          options={KIND_OPTIONS}
        />
        <View style={styles.field}>
          <Text variant="callout" tone="secondary" nativeID={NAME_LABEL_ID}>
            Name
          </Text>
          <NameField ref={input} value={form.name} onChange={form.setName} onSubmit={submit} kind={kind} tone={form.check.tone} />
          <NameHint check={form.check} length={form.name.length} />
        </View>
        <View style={styles.buttons}>
          <View style={styles.cancel}>
            <Button label="Cancel" variant="secondary" onPress={() => ref.current?.dismiss()} />
          </View>
          <View style={styles.create}>
            <Button label="Create" disabled={form.check.tone !== 'ok'} onPress={submit} />
          </View>
        </View>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  body: { gap: 16 },
  field: { gap: 8 },
  buttons: { flexDirection: 'row', gap: 8 },
  cancel: { flex: 1 },
  create: { flex: 2 },
});
