import { Snackbar } from '@/components/feedback/Snackbar';
import { OverlaySlot } from '@/components/layout/OverlaySlot';
import { Toast } from '@/components/feedback/Toast';
import { joinPath } from '@/lib/files';
import { ArchiveSheets } from '@/features/archives/components/ArchiveSheets';
import { TagsSheet } from '@/features/tags/components/TagsSheet';
import { DestinationSheet } from '@/features/transfer/components/DestinationSheet';
import { PasteOverlay } from '@/features/transfer/components/PasteOverlay';

import type { useFolderBrowser } from '../hooks/useFolderBrowser';
import { SelectionBar } from './selection/SelectionBar';
import { ActionsSheet } from './sheets/ActionsSheet';
import { EntryInfoSheet } from './sheets/EntryInfoSheet';
import { FileOperationSheets } from './sheets/FileOperationSheets';
import { NewItemSheet } from './sheets/NewItemSheet';
import { ViewOptionsSheet } from './sheets/ViewOptionsSheet';

type BrowserState = ReturnType<typeof useFolderBrowser>;

/** Sheet refs from `useFolderBrowser`, passed separately from render state. */
export type FolderSheetRefs = Pick<
  BrowserState,
  | 'viewSheet'
  | 'newSheet'
  | 'infoSheet'
  | 'actionsSheet'
  | 'renameSheet'
  | 'batchSheet'
  | 'deleteSheet'
  | 'conflictSheet'
  | 'destSheet'
  | 'compressSheet'
  | 'extractSheet'
  | 'pickSheet'
  | 'tagsSheet'
>;

/** Props for `FolderOverlays`. */
export interface FolderOverlaysProps {
  /** Folder state from `useFolderBrowser` (without the refs). */
  browser: Omit<BrowserState, keyof FolderSheetRefs>;
  sheets: FolderSheetRefs;
}

/**
 * Everything drawn over the folder list: the selection bar, every sheet (view options, new item,
 * actions, details, rename, delete, destination picker, conflicts, compress / extract), the
 * paste bar, toasts and the snackbar.
 */
export function FolderOverlays({
  browser,
  sheets: { viewSheet, newSheet, infoSheet, actionsSheet, renameSheet, batchSheet, deleteSheet, conflictSheet, destSheet, compressSheet, extractSheet, pickSheet, tagsSheet },
}: FolderOverlaysProps) {
  const { posixPath, view, listing, labels, status, create, details, selection, operations, paste, transfer, feedback, archives } = browser;
  return (
    <>
      <ViewOptionsSheet
        ref={viewSheet}
        folderName={labels.folderName}
        itemCount={listing.entries.length}
        options={view.options}
        perFolder={view.perFolder}
        onApply={view.apply}
      />
      <OverlaySlot>{selection.selecting && <SelectionBar actions={selection.barActions} />}</OverlaySlot>
      <ActionsSheet ref={actionsSheet} entries={selection.sheetEntries} pathOf={selection.pathOf} handlers={selection.sheetHandlers} active={selection.sheetActive} />
      {posixPath && (
        <>
          <NewItemSheet
            ref={newSheet}
            parentPath={posixPath}
            locationLabel={labels.locationLabel}
            existingNames={listing.existingNames}
            kind={create.kind}
            onKindChange={create.setKind}
            onCreated={listing.reload}
          />
          <FileOperationSheets
            renameSheet={renameSheet}
            batchSheet={batchSheet}
            deleteSheet={deleteSheet}
            targets={operations.targets}
            folderPath={posixPath}
            folderName={labels.folderName}
            locationLabel={labels.locationLabel}
            existingNames={listing.existingNames}
            onRenamed={operations.onRenamed}
            onBatchRenamed={operations.onBatchRenamed}
            onDeleted={operations.onDeleted}
          />
          <DestinationSheet ref={destSheet} draft={transfer.draft} onConfirm={transfer.confirm} onBrowse={transfer.browse} />
          <ArchiveSheets compressSheet={compressSheet} extractSheet={extractSheet} pickSheet={pickSheet} state={archives} />
          <TagsSheet ref={tagsSheet} items={operations.targets.map((entry) => ({ entry, path: joinPath(posixPath, entry.name) }))} onDone={selection.exit} />
          <PasteOverlay
            paste={paste}
            conflictSheet={conflictSheet}
            destName={labels.folderName}
            hidden={selection.selecting}
            canPaste={status.readable}
          />
        </>
      )}
      <OverlaySlot>
        <Toast message={feedback.toast} />
      </OverlaySlot>
      <OverlaySlot>
        <Snackbar snackbar={feedback.snackbar} onAction={feedback.actSnackbar} />
      </OverlaySlot>
      <EntryInfoSheet ref={infoSheet} target={details?.target ?? null} actions={details?.actions} />
    </>
  );
}
