import { getPandoraCore, type FileEntry } from 'pandora-core';
import { useRef, useState, type RefObject } from 'react';

import type { SheetHandle } from '@/components/sheet/Sheet';
import { plural } from '@/lib/format';

import { rememberDestination } from '../services/recentDestinations';
import type { Clipboard, Conflict, ConflictChoice } from '../types';
import { buildTransferItems, findConflicts } from '../utils/conflicts';
import { itemsLabel, prettyPath } from '../utils/jobs';
import { destinationProblem } from '../utils/tree';
import { setClipboard, useClipboard } from './useClipboard';
import { useTransferJob } from './useTransferJob';

/** Where a paste is going. */
export interface PasteTarget {
  folder: string;
  name: string;
  entries: FileEntry[];
}

/** Conflicts being asked about, one at a time. */
interface PendingConflicts {
  list: Conflict[];
  index: number;
  choices: Map<string, ConflictChoice>;
}

/** Inputs for `usePaste`. */
export interface PasteInput {
  /** The folder on screen: where "Paste here" goes. */
  current: PasteTarget;
  /** Ref of the `<ConflictSheet>`. */
  conflictSheet: RefObject<SheetHandle | null>;
  /** Re-lists the folder on screen after a paste. */
  reload: () => void;
  showToast: (message: string) => void;
}

/**
 * Pasting the clipboard (PasteBar, DestinationPicker and Conflict artboards).
 *
 * 1. Name clashes are found up front and asked about one by one (Replace / Keep both / Skip,
 *    optionally for all the rest). Copying into the folder the items came from keeps both
 *    without asking.
 * 2. The resolved items run as one native job, with live progress for the paste bar.
 * 3. The clipboard is cleared, the folder reloads, and a toast reports the result.
 *
 * @param input - The folder on screen and callbacks.
 * @returns `clipboard`, `progress`, `target` (where the paste is going), `paste()` (into the
 *   folder on screen), `pasteInto(folder, name, clipboard?)` (anywhere, e.g. from the picker),
 *   `stop()`, `togglePause()`, `clear()`, the `conflict` being asked about, `resolve(choice, all)` and
 *   `onConflictDismissed()`.
 */
export function usePaste({ current, conflictSheet, reload, showToast }: PasteInput) {
  const clipboard = useClipboard();
  const job = useTransferJob();
  const [target, setTarget] = useState<PasteTarget>(current);
  const [pending, setPending] = useState<PendingConflicts | null>(null);
  // True once every conflict is answered, so dismissing the sheet then doesn't abort.
  const resolved = useRef(false);

  const execute = async (clip: Clipboard, dest: PasteTarget, choices: ReadonlyMap<string, ConflictChoice>) => {
    const items = buildTransferItems(clip.items, dest.folder, new Set(dest.entries.map((e) => e.name)), choices);
    if (items.length === 0) {
      setClipboard(null);
      showToast('Nothing to paste · everything was skipped');
      return;
    }
    const verb = clip.mode === 'move' ? 'Moved' : 'Copied';
    const result = await job.run({
      items,
      mode: clip.mode,
      title: itemsLabel(clip.items.map((i) => i.path)),
      from: prettyPath(clip.fromFolder),
      to: prettyPath(dest.folder),
    });
    setClipboard(null);
    rememberDestination(dest.folder);
    reload();
    if (result.cancelled) showToast(`Stopped · ${plural(result.filesDone, 'file')} ${verb.toLowerCase()}`);
    else showToast(`${verb} ${plural(result.done, 'item')} to ${dest.name}${result.failed ? ` · ${result.failed} failed` : ''}`);
  };

  /** One paste at a time per screen: say so instead of silently ignoring the request. */
  const busy = () => {
    if (job.progress) showToast('Wait for the current paste to finish');
    return !!job.progress;
  };

  const start = (clip: Clipboard, dest: PasteTarget) => {
    if (busy()) return;
    setTarget(dest);
    const sameFolder = clip.fromFolder === dest.folder;
    if (sameFolder && clip.mode === 'move') {
      showToast('These items are already in this folder');
      return;
    }
    // "Paste here" inside a folder that is itself on the clipboard (the picker already blocks it).
    const problem = destinationProblem(clip, dest.folder);
    if (problem) {
      showToast(problem);
      return;
    }
    const conflicts = findConflicts(clip.items, dest.entries);
    if (conflicts.length === 0) return void execute(clip, dest, new Map());
    // Copying next to the originals: duplicate them.
    if (sameFolder) return void execute(clip, dest, new Map(conflicts.map((c) => [c.incoming.path, 'both' as const])));
    resolved.current = false;
    setPending({ list: conflicts, index: 0, choices: new Map() });
    conflictSheet.current?.present();
  };

  // Lists the folder afresh (hidden files included) rather than trusting the screen's listing,
  // which hides dot files and may be stale: missed clashes would fail instead of asking.
  const paste = () => {
    if (clipboard) void pasteInto(current.folder, current.name, clipboard);
  };

  const pasteInto = async (folder: string, name: string, clip: Clipboard | null = clipboard) => {
    if (!clip || busy()) return;
    if (clip !== clipboard) setClipboard(clip);
    const listed = await getPandoraCore().listDirectory(folder, { includeHidden: true });
    start(clip, { folder, name, entries: listed.entries });
  };

  const resolve = (choice: ConflictChoice, applyToRest: boolean) => {
    if (!pending || !clipboard) return;
    const choices = new Map(pending.choices);
    const upto = applyToRest ? pending.list.length : pending.index + 1;
    for (let i = pending.index; i < upto; i++) choices.set(pending.list[i]!.incoming.path, choice);
    if (upto < pending.list.length) {
      setPending({ ...pending, index: upto, choices });
      return;
    }
    resolved.current = true;
    setPending(null);
    conflictSheet.current?.dismiss();
    void execute(clipboard, target, choices);
  };

  const onConflictDismissed = () => {
    if (resolved.current) return;
    setPending(null);
    showToast('Paste cancelled');
  };

  const clear = () => {
    setClipboard(null);
    showToast('Clipboard cleared');
  };

  const conflict = pending ? { conflict: pending.list[pending.index]!, remaining: pending.list.length - pending.index - 1 } : null;
  return { clipboard, progress: job.progress, target, paste, pasteInto, stop: job.cancel, togglePause: job.togglePause, clear, conflict, resolve, onConflictDismissed };
}
