import type { RefObject } from 'react';

import type { SheetHandle } from '@/components/sheet/Sheet';
import { DestinationSheet } from '@/features/transfer/components/DestinationSheet';

import type { useArchiveSheets } from '../hooks/useArchiveSheets';
import { CompressSheet } from './CompressSheet';
import { ExtractSheet } from './ExtractSheet';

type Sheets = ReturnType<typeof useArchiveSheets>;

/** Props for `ArchiveSheets`. */
export interface ArchiveSheetsProps {
  compressSheet: RefObject<SheetHandle | null>;
  extractSheet: RefObject<SheetHandle | null>;
  pickSheet: RefObject<SheetHandle | null>;
  state: Sheets['state'];
}

/** The Compress and Extract sheets plus the folder picker behind "Choose folder…". */
export function ArchiveSheets({ compressSheet, extractSheet, pickSheet, state }: ArchiveSheetsProps) {
  return (
    <>
      <CompressSheet ref={compressSheet} sources={state.sources} folder={state.folder} onFinished={state.onCompressed} />
      <ExtractSheet ref={extractSheet} archive={state.archive} picked={state.picked} onChooseFolder={state.chooseFolder} onFinished={state.onExtracted} />
      <DestinationSheet ref={pickSheet} draft={state.pickDraft} labels={{ title: 'Extract to', confirm: 'Extract here' }} onConfirm={state.onPicked} />
    </>
  );
}
