import type { RefObject } from 'react';
import { StyleSheet, View } from 'react-native';

import { Sheet, type SheetHandle } from '@/components/sheet/Sheet';
import { useDeferredSheetAction } from '@/components/sheet/useDeferredSheetAction';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { ChecksumSection } from '@/features/checksums/components/ChecksumSection';

import type { DetailsAction, DetailsTarget } from '../../types';
import { buildDetailRows } from '../../utils/details';
import { DetailsActionList } from './DetailsActionList';
import { DetailsHeader } from './DetailsHeader';
import { DetailsTable } from './DetailsTable';

/** Props for `EntryInfoSheet`. */
export interface EntryInfoSheetProps {
  ref: RefObject<SheetHandle | null>;
  /** What to describe; nothing renders while null. */
  target: DetailsTarget | null;
  /** Menu actions; without any, a Done button is shown instead. */
  actions?: DetailsAction[];
}

/**
 * Details for a file or folder (Properties artboard, condensed): the table, checksums for files,
 * and the actions that have no button on screen. Actions run once the sheet has closed, so they can open another sheet.
 */
export function EntryInfoSheet({ ref, target, actions = [] }: EntryInfoSheetProps) {
  const deferred = useDeferredSheetAction(ref);
  const run = (action: DetailsAction) => deferred.run(action.onPress);

  return (
    <Sheet ref={ref} onDidDismiss={deferred.onDidDismiss}>
      {target && (
        <View style={styles.body}>
          <DetailsHeader target={target} />
          <DetailsTable rows={buildDetailRows(target)} />
          {target.entry.kind === 'file' && target.path && <ChecksumSection path={target.path} />}
          {actions.length > 0 ? (
            <DetailsActionList actions={actions} onRun={run} />
          ) : (
            <>
              {target.entry.kind !== 'directory' && (
                <Text variant="caption" tone="tertiary">
                  Opening files in Pandora&apos;s viewers is coming next.
                </Text>
              )}
              <Button label="Done" variant="secondary" onPress={() => ref.current?.dismiss()} />
            </>
          )}
        </View>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  body: { gap: 18 },
});
