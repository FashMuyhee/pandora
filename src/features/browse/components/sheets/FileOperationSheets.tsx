import type { FileEntry } from 'pandora-core';
import { useCallback, type RefObject } from 'react';

import type { SheetHandle } from '@/components/sheet/Sheet';
import { joinPath } from '@/lib/files';

import type { DeleteOutcome } from '../../hooks/useDeleteForm';
import { DeleteSheet } from './delete/DeleteSheet';
import { RenameSheets } from './rename/RenameSheets';

/** Props for `FileOperationSheets`. */
export interface FileOperationSheetsProps {
  renameSheet: RefObject<SheetHandle | null>;
  batchSheet: RefObject<SheetHandle | null>;
  deleteSheet: RefObject<SheetHandle | null>;
  /** Entries the open operation acts on. */
  targets: FileEntry[];
  folderPath: string;
  folderName: string;
  locationLabel: string;
  existingNames: ReadonlySet<string>;
  onRenamed: (newName: string) => void;
  onBatchRenamed: (renamed: number, failed: number) => void;
  onDeleted: (outcome: DeleteOutcome) => void;
}

/** Every sheet that changes files in a folder (rename, batch rename, delete). */
export function FileOperationSheets({ deleteSheet, onDeleted, ...rest }: FileOperationSheetsProps) {
  const { folderPath } = rest;
  const pathOf = useCallback((e: FileEntry) => joinPath(folderPath, e.name), [folderPath]);
  return (
    <>
      <RenameSheets
        renameSheet={rest.renameSheet}
        batchSheet={rest.batchSheet}
        entries={rest.targets}
        folderPath={rest.folderPath}
        folderName={rest.folderName}
        locationLabel={rest.locationLabel}
        existingNames={rest.existingNames}
        onRenamed={rest.onRenamed}
        onBatchRenamed={rest.onBatchRenamed}
      />
      <DeleteSheet ref={deleteSheet} entries={rest.targets} pathOf={pathOf} folderName={rest.folderName} onDeleted={onDeleted} />
    </>
  );
}
