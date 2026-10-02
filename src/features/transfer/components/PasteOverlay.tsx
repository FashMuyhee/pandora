import type { RefObject } from 'react';

import { OverlaySlot } from '@/components/layout/OverlaySlot';
import type { SheetHandle } from '@/components/sheet/Sheet';

import type { usePaste } from '../hooks/usePaste';
import { ConflictSheet } from './ConflictSheet';
import { PasteBar } from './PasteBar';

/** Props for `PasteOverlay`. */
export interface PasteOverlayProps {
  /** State and actions from `usePaste`. */
  paste: ReturnType<typeof usePaste>;
  conflictSheet: RefObject<SheetHandle | null>;
  /** Name of the folder on screen (where "Paste here" goes). */
  destName: string;
  /** Hide the bar (e.g. while selecting). */
  hidden: boolean;
  /** The folder can receive pasted items. */
  canPaste: boolean;
}

/** The paste bar plus the conflict sheet for one destination folder. */
export function PasteOverlay({ paste, conflictSheet, destName, hidden, canPaste }: PasteOverlayProps) {
  const { clipboard } = paste;
  return (
    <>
      <OverlaySlot>
        {clipboard && !hidden && (
          <PasteBar
            clipboard={clipboard}
            progress={paste.progress}
            destName={paste.progress ? paste.target.name : destName}
            canPaste={canPaste}
            onPaste={paste.paste}
            onClear={paste.clear}
            onStop={paste.stop}
            onTogglePause={paste.togglePause}
          />
        )}
      </OverlaySlot>
      <ConflictSheet
        ref={conflictSheet}
        conflict={paste.conflict?.conflict ?? null}
        remaining={paste.conflict?.remaining ?? 0}
        destFolder={paste.target.folder}
        destName={paste.target.name}
        mode={clipboard?.mode ?? 'copy'}
        onResolve={paste.resolve}
        onDismissed={paste.onConflictDismissed}
      />
    </>
  );
}
