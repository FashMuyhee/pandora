import type { TransferMode } from 'pandora-core';
import { useState, type RefObject } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Sheet, type SheetHandle } from '@/components/sheet/Sheet';
import { SheetHeader } from '@/components/sheet/SheetHeader';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { joinPath } from '@/lib/files';
import { useTheme } from '@/theme';

import type { Conflict, ConflictChoice } from '../types';
import { conflictNoun, uniqueName } from '../utils/conflicts';
import { ConflictSide } from './ConflictSide';

/** Props for `ConflictSheet`. */
export interface ConflictSheetProps {
  ref: RefObject<SheetHandle | null>;
  /** The clash being asked about; nothing renders while null. */
  conflict: Conflict | null;
  /** Conflicts after this one (offers "Apply to the other N"). */
  remaining: number;
  destFolder: string;
  destName: string;
  mode: TransferMode;
  onResolve: (choice: ConflictChoice, applyToRest: boolean) => void;
  /** The sheet was closed without a choice. */
  onDismissed: () => void;
}

/** Name clash during a paste (Conflict artboard): compare both versions, then Replace / Keep both / Skip. */
export function ConflictSheet({ ref, conflict, onDismissed, ...rest }: ConflictSheetProps) {
  return (
    <Sheet ref={ref} onDidDismiss={onDismissed}>
      {/* Keyed by the conflict so the choice and checkbox reset for each new clash. */}
      {conflict && <ConflictBody key={conflict.incoming.path} conflict={conflict} {...rest} />}
    </Sheet>
  );
}

/** Sheet content for one conflict; owns the highlighted choice and "apply to all". */
function ConflictBody({
  conflict,
  remaining,
  destFolder,
  destName,
  mode,
  onResolve,
}: Omit<ConflictSheetProps, 'ref' | 'conflict' | 'onDismissed'> & { conflict: Conflict }) {
  const theme = useTheme();
  const [applyAll, setApplyAll] = useState(false);
  const [highlight, setHighlight] = useState<ConflictChoice>('replace');
  const { incoming, existing } = conflict;
  const folder = incoming.entry.kind === 'directory';
  const incomingNewer = incoming.entry.modifiedMs > existing.modifiedMs;
  const both = uniqueName(incoming.entry.name, new Set([existing.name]), folder);
  const hint = {
    replace: folder ? 'Files from both are merged; same names are replaced.' : `${existing.name} exists in ${destName}. Which one should stay?`,
    skip: `The one in ${destName} stays. This ${conflictNoun(incoming.entry)} won’t be ${mode === 'move' ? 'moved' : 'copied'}.`,
    both: `Both stay. The new one is saved as ${both}.`,
  }[highlight];
  const replaceLabel = folder ? 'Merge folders' : incomingNewer ? 'Replace with newer' : 'Replace';

  return (
    <View accessibilityLabel="File conflict" style={styles.body}>
      <SheetHeader title={`This ${conflictNoun(incoming.entry)} is already here`} subtitle={hint} />
      <View style={styles.sides}>
        <ConflictSide
          entry={existing}
          path={joinPath(destFolder, existing.name)}
          label={`In ${destName}`}
          newer={!incomingNewer && existing.modifiedMs !== incoming.entry.modifiedMs}
          kept={highlight !== 'replace' || folder}
          onPress={() => setHighlight('skip')}
        />
        <ConflictSide
          entry={incoming.entry}
          path={incoming.path}
          label={mode === 'move' ? 'Moving' : 'Copying'}
          newer={incomingNewer}
          kept={highlight !== 'skip'}
          onPress={() => setHighlight('replace')}
        />
      </View>
      {remaining > 0 && (
        <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: applyAll }} onPress={() => setApplyAll(!applyAll)} style={styles.applyRow}>
          <View style={[styles.box, { borderColor: applyAll ? theme.colors.accent : theme.colors.textTertiary, backgroundColor: applyAll ? theme.colors.accent : 'transparent' }]}>
            {applyAll && <Icon name="check" size={13} color={theme.colors.onPrimary} strokeWidth={3} />}
          </View>
          <Text variant="body" style={styles.applyText}>
            Apply to the other {remaining} {remaining === 1 ? 'conflict' : 'conflicts'}
          </Text>
        </Pressable>
      )}
      <View style={styles.buttons}>
        <Button label={replaceLabel} onPress={() => onResolve('replace', applyAll)} />
        <View style={styles.row}>
          <View style={styles.flex}>
            <Button label="Keep both" variant="secondary" height={50} onPress={() => onResolve('both', applyAll)} />
          </View>
          <View style={styles.flex}>
            <Button label="Skip" variant="secondary" height={50} onPress={() => onResolve('skip', applyAll)} />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { gap: 16 },
  sides: { flexDirection: 'row', gap: 10 },
  applyRow: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 12 },
  box: { width: 20, height: 20, borderRadius: 4, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  applyText: { flex: 1, fontSize: 14 },
  buttons: { gap: 8 },
  row: { flexDirection: 'row', gap: 8 },
  flex: { flex: 1 },
});
