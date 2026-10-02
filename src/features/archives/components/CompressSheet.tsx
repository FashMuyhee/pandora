import type { ArchiveTask } from 'pandora-core';
import type { RefObject } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Sheet, type SheetHandle } from '@/components/sheet/Sheet';
import { SheetFooterButtons } from '@/components/sheet/SheetFooterButtons';
import { SheetHeader } from '@/components/sheet/SheetHeader';
import { Group } from '@/components/ui/Group';
import { PhaseButton } from '@/components/ui/PhaseButton';
import { Segmented } from '@/components/ui/Segmented';
import { SwitchRow } from '@/components/ui/SwitchRow';
import { Text } from '@/components/ui/Text';
import { ValidationHint } from '@/components/ui/ValidationHint';
import { selectionMeta } from '@/features/browse/utils/selection';
import { plural } from '@/lib/format';

import { ARCHIVE_FORMATS, LEVEL_NAMES } from '../constants';
import { useCompressForm, type CompressSource } from '../hooks/useCompressForm';
import { taskFraction } from '../utils/archiveLabels';
import { ArchiveIcon } from './ArchiveIcon';
import { ArchiveNameField } from './ArchiveNameField';
import { EstimateCard } from './EstimateCard';
import { LevelSlider } from './LevelSlider';
import { PasswordField } from './PasswordField';

/** Props for `CompressSheet`. */
export interface CompressSheetProps {
  ref: RefObject<SheetHandle | null>;
  /** What to pack; nothing renders while empty. */
  sources: CompressSource[];
  /** Folder the archive is saved in. */
  folder: string;
  /** Called once the task ends (the sheet closes itself after a success). */
  onFinished: (task: ArchiveTask) => void;
}

/** Compress sheet (Compress artboard): format, level, password, name, estimate, then a progress button. */
export function CompressSheet({ ref, sources, folder, onFinished }: CompressSheetProps) {
  const form = useCompressForm({
    sources,
    folder,
    onFinished: (task) => {
      if (task.state === 'done') setTimeout(() => ref.current?.dismiss(), 600);
      onFinished(task);
    },
  });
  const entries = sources.map((s) => s.entry);
  const passwordSub = !form.canEncrypt ? `${form.format.toUpperCase()} archives are saved without a password` : 'AES-256 · needed to open the archive';

  return (
    <Sheet ref={ref} onWillPresent={form.prepare} onDidDismiss={form.cancelTask}>
      {sources.length > 0 && (
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <SheetHeader title={`Compress ${plural(sources.length, 'item')}`} subtitle={selectionMeta(entries)} monoSubtitle leading={<ArchiveIcon />} />
          <View style={styles.field}>
            <Text variant="callout" tone="secondary">
              Format
            </Text>
            <Segmented options={ARCHIVE_FORMATS} value={form.format} onChange={form.setFormat} accessibilityLabel="Archive format" />
          </View>
          <View style={styles.field}>
            <View style={styles.labelRow}>
              <Text variant="callout" tone="secondary">
                Level
              </Text>
              <Text variant="callout">{LEVEL_NAMES[form.level]}</Text>
            </View>
            <LevelSlider value={form.level} onChange={form.setLevel} />
          </View>
          <Group bordered={false}>
            <SwitchRow title="Password" subtitle={passwordSub} value={form.passwordOn} onChange={form.canEncrypt ? form.toggleEncrypt : () => {}} last={!form.passwordOn} />
            {form.passwordOn && (
              <View style={styles.password}>
                <PasswordField value={form.password} onChange={form.setPassword} invalid={form.passwordCheck?.tone === 'bad'} />
                {form.passwordCheck && <ValidationHint tone={form.passwordCheck.tone} message={form.passwordCheck.message} />}
              </View>
            )}
          </Group>
          <View style={styles.field}>
            <Text variant="callout" tone="secondary">
              Archive name
            </Text>
            <ArchiveNameField value={form.name} onChange={form.setName} ext={form.ext} invalid={!form.nameCheck.ok} />
            <ValidationHint tone={form.nameCheck.tone} message={form.nameCheck.message} />
          </View>
          <EstimateCard estimate={form.estimate} total={form.total} store={form.level === 0} />
          <SheetFooterButtons onCancel={() => ref.current?.dismiss()}>
            <PhaseButton
              phase={form.phase}
              labels={['Compress', 'Compressing…', 'Saved']}
              disabled={!form.valid}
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
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  password: { paddingHorizontal: 12, paddingBottom: 12, gap: 6 },
});
