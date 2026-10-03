import type { ArchiveTask } from 'pandora-core';
import type { RefObject } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Sheet, type SheetHandle } from '@/components/sheet/Sheet';
import { SheetFooterButtons } from '@/components/sheet/SheetFooterButtons';
import { SheetHeader } from '@/components/sheet/SheetHeader';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { PhaseButton } from '@/components/ui/PhaseButton';
import { Segmented } from '@/components/ui/Segmented';
import { Text } from '@/components/ui/Text';
import { ValidationHint } from '@/components/ui/ValidationHint';
import { basename } from '@/lib/files';
import { formatBytes, formatCount } from '@/lib/format';
import { useTheme } from '@/theme';

import { CONFLICT_POLICIES } from '../constants';
import { useExtractForm } from '../hooks/useExtractForm';
import { extractingLabel, formatChip, taskFraction } from '../utils/archiveLabels';
import { policyNote } from '../utils/extract';
import { ArchiveIcon } from './ArchiveIcon';
import { ClashChoices } from './ClashChoices';
import { ExtractTargets } from './ExtractTargets';
import { PasswordField } from './PasswordField';
import { StatTiles } from './StatTiles';

/** Props for `ExtractSheet`. */
export interface ExtractSheetProps {
  ref: RefObject<SheetHandle | null>;
  /** Archive to extract; nothing renders while null. */
  archive: string | null;
  /** Entry paths to extract (from the archive browser); empty for everything. */
  picked?: readonly string[];
  /**
   * Opens the destination picker (the sheet closes first). Call `choose` with the picked folder;
   * the sheet reopens on it.
   */
  onChooseFolder: (choose: (folder: string) => void) => void;
  onFinished: (task: ArchiveTask) => void;
}

const NONE: readonly string[] = [];

/** Extract sheet (Extract artboard): stats, destination, name-clash policy, space check, progress. */
export function ExtractSheet({ ref, archive, picked = NONE, onChooseFolder, onFinished }: ExtractSheetProps) {
  const theme = useTheme();
  const form = useExtractForm({
    archive,
    picked,
    onFinished: (task) => {
      if (task.state === 'done') setTimeout(() => ref.current?.dismiss(), 600);
      onFinished(task);
    },
  });
  const info = form.info;
  const locked = info?.status === 'needsPassword' || info?.status === 'wrongPassword';
  const ok = info?.status === 'ok';
  const tooBig = ok && form.free > 0 && form.needed > form.free;

  return (
    <Sheet ref={ref} onWillPresent={form.prepare} onDidDismiss={form.cancelTask}>
      {archive && (
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <SheetHeader
            title="Extract archive"
            subtitle={info && info.format ? `${basename(archive)} · ${formatChip(info)}` : basename(archive)}
            monoSubtitle
            leading={<ArchiveIcon />}
          />
          {!info && (
            <Text variant="callout" tone="tertiary">
              Reading the archive…
            </Text>
          )}
          {info && !ok && !locked && <ValidationHint tone="bad" message={info.status === 'unsupported' ? "Pandora can't open this kind of archive" : "This archive can't be read"} />}
          {locked && (
            <View style={styles.field}>
              <Text variant="callout" tone="secondary">
                Password
              </Text>
              <PasswordField value={form.password} onChange={form.setPassword} onSubmit={form.unlock} invalid={info.status === 'wrongPassword'} />
              <ValidationHint
                tone={info.status === 'wrongPassword' ? 'bad' : 'muted'}
                message={info.status === 'wrongPassword' ? 'Wrong password. Check caps lock.' : 'This archive is encrypted.'}
              />
              <Button label="Unlock" disabled={!form.password} onPress={form.unlock} />
            </View>
          )}
          {ok && (
            <>
              <StatTiles
                stats={[
                  { label: 'entries', value: form.counts.entries },
                  { label: 'files', value: form.counts.files },
                  { label: 'folders', value: form.counts.folders },
                ]}
              />
              <ExtractTargets
                target={form.target}
                here={form.here}
                newFolderName={form.newFolderName}
                chosen={form.chosen}
                onTarget={form.setTarget}
                onChoose={() => {
                  ref.current?.dismiss();
                  onChooseFolder((folder) => {
                    form.choose(folder);
                    ref.current?.present();
                  });
                }}
              />
              <View style={styles.field}>
                <Text variant="callout" tone="secondary">
                  If a file already exists
                </Text>
                <Segmented options={CONFLICT_POLICIES} value={form.policy} onChange={form.setPolicy} accessibilityLabel="If a file already exists" />
                <Text variant="caption" tone="tertiary" accessibilityLiveRegion="polite" style={styles.note}>
                  {policyNote(form.policy, form.clashes)}
                </Text>
                {form.policy === 'ask' && form.clashes > 0 && <ClashChoices names={form.clashNames} choices={form.choices} onChoose={form.setChoice} />}
              </View>
              <View style={styles.space}>
                <Icon name="info" size={14} color={tooBig ? theme.colors.danger : theme.colors.textTertiary} strokeWidth={2} />
                <Text variant="caption" color={tooBig ? theme.colors.danger : theme.colors.textTertiary}>
                  Needs {formatBytes(form.needed)} · {formatBytes(form.free)} free on {form.volumeName}
                </Text>
              </View>
            </>
          )}
          <SheetFooterButtons onCancel={() => ref.current?.dismiss()}>
            <PhaseButton
              phase={form.phase}
              labels={[`Extract ${formatCount(form.counts.entries)} ${form.counts.entries === 1 ? 'entry' : 'entries'}`, extractingLabel(form.task), 'Extracted']}
              disabled={!ok || tooBig}
              progress={taskFraction(form.task)}
              onPress={() => void form.submit()}
            />
          </SheetFooterButtons>
        </ScrollView>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  body: { gap: 16 },
  field: { gap: 8 },
  note: { paddingHorizontal: 4 },
  space: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 4 },
});
