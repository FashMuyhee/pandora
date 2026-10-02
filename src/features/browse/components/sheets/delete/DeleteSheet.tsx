import type { FileEntry } from 'pandora-core';
import type { RefObject } from 'react';
import { StyleSheet, View } from 'react-native';

import { Sheet, type SheetHandle } from '@/components/sheet/Sheet';
import { SheetFooterButtons } from '@/components/sheet/SheetFooterButtons';
import { SheetHeader } from '@/components/sheet/SheetHeader';
import { PhaseButton } from '@/components/ui/PhaseButton';
import { Text } from '@/components/ui/Text';
import { DEFAULT_RETENTION_DAYS } from '@/features/trash/constants';
import { mixParts } from '@/features/trash/utils/trashFormat';
import { formatBytes, plural } from '@/lib/format';
import { useTheme } from '@/theme';

import { useDeleteForm, type DeleteOutcome } from '../../../hooks/useDeleteForm';
import type { PathOf } from '../../../types';
import { selectionBytes } from '../../../utils/selection';
import { DeleteItemList } from './DeleteItemList';
import { DeleteModeOption } from './DeleteModeOption';

/** Props for `DeleteSheet`. */
export interface DeleteSheetProps {
  ref: RefObject<SheetHandle | null>;
  /** Entries to delete; nothing renders while empty. */
  entries: FileEntry[];
  /** Where each entry lives. */
  pathOf: PathOf;
  /** Where they come from, for "2 photos and 1 video from Camera". */
  folderName: string;
  /** Called after the delete, once the sheet starts closing. */
  onDeleted: (outcome: DeleteOutcome) => void;
}

/** "Natural" list: "a", "a and b", "a, b and c". */
const sentence = (parts: string[]) => (parts.length <= 1 ? (parts[0] ?? '') : `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}`);

/**
 * Delete confirmation (DeleteConfirm artboard): what's going, and how — Move to Trash (default,
 * undoable) or Delete permanently.
 */
export function DeleteSheet({ ref, entries, pathOf, folderName, onDeleted }: DeleteSheetProps) {
  const theme = useTheme();
  const form = useDeleteForm({
    entries,
    pathOf,
    onDone: (outcome) => {
      ref.current?.dismiss();
      onDeleted(outcome);
    },
  });
  const n = entries.length;
  const bytes = selectionBytes(entries);
  const trash = form.mode === 'trash';

  return (
    <Sheet ref={ref} onWillPresent={form.reset}>
      {n > 0 && (
        <View style={styles.body}>
          <SheetHeader title={`Delete ${n === 1 ? entries[0]!.name : plural(n, 'item')}?`} subtitle={`${sentence(mixParts(entries))} from ${folderName}`} />
          <DeleteItemList entries={entries} pathOf={pathOf} />
          <View accessibilityRole="radiogroup" style={styles.modes}>
            <Text variant="callout" tone="secondary">
              How to delete
              {bytes > 0 && (
                <Text variant="mono" style={{ color: theme.colors.text }}>
                  {' '}· {formatBytes(bytes)}
                </Text>
              )}
            </Text>
            <DeleteModeOption
              title="Move to Trash"
              subtitle={`Restore any time in the next ${DEFAULT_RETENTION_DAYS} days`}
              icon="trash"
              selected={trash}
              onPress={() => form.setMode('trash')}
              isDefault
            />
            <DeleteModeOption
              title="Delete permanently"
              subtitle={`${bytes > 0 ? `Frees ${formatBytes(bytes)} now · ` : ''}can’t be undone`}
              icon="warn"
              selected={!trash}
              onPress={() => form.setMode('permanent')}
              danger
            />
          </View>
          <SheetFooterButtons onCancel={() => ref.current?.dismiss()}>
            <PhaseButton
              phase={form.phase}
              labels={trash ? ['Move to Trash', 'Moving…', 'In Trash'] : ['Delete forever', 'Deleting…', 'Deleted']}
              destructive={!trash}
              onPress={form.submit}
            />
          </SheetFooterButtons>
        </View>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  body: { gap: 16 },
  modes: { gap: 8 },
});
