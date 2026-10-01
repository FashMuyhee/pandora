import type { FileEntry } from 'pandora-core';
import type { RefObject } from 'react';

import type { SheetHandle } from '@/components/sheet/Sheet';

import { BatchRenameSheet } from './BatchRenameSheet';
import { RenameSheet } from './RenameSheet';

/** Props for `RenameSheets`. */
export interface RenameSheetsProps {
  renameSheet: RefObject<SheetHandle | null>;
  batchSheet: RefObject<SheetHandle | null>;
  /** Entries being renamed: one opens Rename, several open Batch rename. */
  entries: FileEntry[];
  folderPath: string;
  folderName: string;
  locationLabel: string;
  existingNames: ReadonlySet<string>;
  onRenamed: (newName: string) => void;
  onBatchRenamed: (renamed: number, failed: number) => void;
}

/** The single and batch rename sheets for a folder, fed from one list of entries. */
export function RenameSheets({ renameSheet, batchSheet, entries, onRenamed, onBatchRenamed, ...folder }: RenameSheetsProps) {
  return (
    <>
      <RenameSheet
        ref={renameSheet}
        entry={entries.length === 1 ? entries[0]! : null}
        folderPath={folder.folderPath}
        existingNames={folder.existingNames}
        onRenamed={onRenamed}
      />
      <BatchRenameSheet ref={batchSheet} entries={entries.length > 1 ? entries : []} {...folder} onRenamed={onBatchRenamed} />
    </>
  );
}
