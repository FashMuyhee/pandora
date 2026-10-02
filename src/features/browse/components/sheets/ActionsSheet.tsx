import type { FileEntry } from 'pandora-core';
import type { RefObject } from 'react';
import { StyleSheet, View } from 'react-native';

import { Sheet, type SheetHandle } from '@/components/sheet/Sheet';
import { useDeferredSheetAction } from '@/components/sheet/useDeferredSheetAction';

import type { PathOf } from '../../types';
import { buildSheetActions, type ActiveActions, type FileActionHandlers } from '../../utils/fileActions';
import { ActionsHeader } from './ActionsHeader';
import { DetailsActionList } from './DetailsActionList';
import { QuickActions } from './QuickActions';

/** Props for `ActionsSheet`. */
export interface ActionsSheetProps {
  ref: RefObject<SheetHandle | null>;
  /** Selected entries; nothing renders while empty. */
  entries: FileEntry[];
  /** Where entries live, for the single item's thumbnail (omitted for picker folders). */
  pathOf?: PathOf;
  /** Callbacks for the actions that work; the rest show as "Soon". */
  handlers: FileActionHandlers;
  /** Toggle actions that are on for the selection (e.g. Pin on a pinned item). */
  active?: ActiveActions;
}

/**
 * Actions sheet (Actions artboard) for the current selection: header, round quick actions and
 * the action list. Actions run after the sheet closes, so they can open another sheet; toggles
 * (Pin) flip in place and leave it open.
 */
export function ActionsSheet({ ref, entries, pathOf, handlers, active }: ActionsSheetProps) {
  const deferred = useDeferredSheetAction(ref);
  const { quick, rows } = buildSheetActions(entries.length, handlers, active);

  return (
    <Sheet ref={ref} onDidDismiss={deferred.onDidDismiss}>
      {entries.length > 0 && (
        <View accessibilityLabel="File actions" style={styles.body}>
          <ActionsHeader entries={entries} pathOf={pathOf} />
          <QuickActions actions={quick} onRun={(a) => (a.toggle ? a.onPress() : deferred.run(a.onPress))} />
          <DetailsActionList actions={rows} onRun={(a) => deferred.run(a.onPress)} minHeight={50} />
        </View>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  body: { gap: 16 },
});
