import { Snackbar } from '@/components/feedback/Snackbar';
import { Toast } from '@/components/feedback/Toast';
import { OverlaySlot } from '@/components/layout/OverlaySlot';
import { displayPath } from '@/features/access/utils/volumes';
import { ArchiveSheets } from '@/features/archives/components/ArchiveSheets';
import { TagsSheet } from '@/features/tags/components/TagsSheet';
import { SelectionBar } from '@/features/browse/components/selection/SelectionBar';
import { ActionsSheet } from '@/features/browse/components/sheets/ActionsSheet';
import { DeleteSheet } from '@/features/browse/components/sheets/delete/DeleteSheet';
import { EntryInfoSheet } from '@/features/browse/components/sheets/EntryInfoSheet';
import { RenameSheets } from '@/features/browse/components/sheets/rename/RenameSheets';
import { DestinationSheet } from '@/features/transfer/components/DestinationSheet';
import { PasteOverlay } from '@/features/transfer/components/PasteOverlay';
import { basename } from '@/lib/files';

import type { useCategoryOperations } from '../hooks/useCategoryOperations';

type Operations = ReturnType<typeof useCategoryOperations>;

/** Sheet refs from `useCategoryOperations`, passed separately from render state. */
export type CategorySheetRefs = Pick<
  Operations,
  'actionsSheet' | 'deleteSheet' | 'destSheet' | 'renameSheet' | 'batchSheet' | 'infoSheet' | 'conflictSheet' | 'compressSheet' | 'extractSheet' | 'pickSheet' | 'tagsSheet'
>;

/** Props for `CategoryOverlays`. */
export interface CategoryOverlaysProps {
  /** Render state from `useCategoryOperations` (without the refs). */
  operations: Omit<Operations, keyof CategorySheetRefs>;
  sheets: CategorySheetRefs;
}

/** Everything drawn over a category list: selection bar, operation sheets (archives too), paste progress, toast and snackbar. */
export function CategoryOverlays({
  operations,
  sheets: { actionsSheet, deleteSheet, destSheet, renameSheet, batchSheet, infoSheet, conflictSheet, compressSheet, extractSheet, pickSheet, tagsSheet },
}: CategoryOverlaysProps) {
  const { selection, actions, paste, transfer, details, flows, feedback, archives } = operations;
  const target = actions.targets[0];
  const sources = new Set(actions.targets.map((t) => t.source));
  const fromLabel = sources.size === 1 ? [...sources][0]! : `${sources.size} places`;
  const folder = target?.hit.parentPath ?? '';

  return (
    <>
      <OverlaySlot>{selection.selecting && <SelectionBar actions={actions.barActions} />}</OverlaySlot>
      <ActionsSheet ref={actionsSheet} entries={actions.sheetEntries} pathOf={actions.pathOf} handlers={actions.sheetHandlers} active={actions.sheetActive} />
      <DeleteSheet ref={deleteSheet} entries={actions.targetEntries} pathOf={actions.pathOf} folderName={fromLabel} onDeleted={flows.onDeleted} />
      <RenameSheets
        renameSheet={renameSheet}
        batchSheet={batchSheet}
        entries={actions.targetEntries.slice(0, 1)}
        folderPath={folder}
        folderName={basename(folder)}
        locationLabel={displayPath(folder)}
        existingNames={actions.renameNames}
        onRenamed={flows.onRenamed}
        onBatchRenamed={flows.onBatchRenamed}
      />
      <DestinationSheet ref={destSheet} draft={transfer.draft} onConfirm={transfer.confirm} onBrowse={transfer.browse} />
      <ArchiveSheets compressSheet={compressSheet} extractSheet={extractSheet} pickSheet={pickSheet} state={archives} />
      <TagsSheet ref={tagsSheet} items={actions.targets.map((i) => ({ entry: i.hit.entry, path: i.path }))} onDone={selection.exit} />
      <PasteOverlay paste={paste} conflictSheet={conflictSheet} destName="" hidden={selection.selecting} canPaste={false} />
      <EntryInfoSheet ref={infoSheet} target={details?.target ?? null} actions={details?.actions} />
      <OverlaySlot>
        <Toast message={feedback.toast} />
      </OverlaySlot>
      <OverlaySlot>
        <Snackbar snackbar={feedback.snackbar} onAction={feedback.actSnackbar} />
      </OverlaySlot>
    </>
  );
}
