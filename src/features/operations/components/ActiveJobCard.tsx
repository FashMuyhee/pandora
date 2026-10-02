import type { TransferJob } from 'pandora-core';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { fileCounts, jobFraction } from '@/features/transfer/utils/jobs';
import { formatBytes, formatCount } from '@/lib/format';
import { useTheme } from '@/theme';

import { formatEta, formatSpeed, jobRoute, jobVerb } from '../utils/operationsFormat';
import { JobProgressBar } from './JobProgressBar';
import { StatGrid } from './StatGrid';

/** Props for `ActiveJobCard`. */
export interface ActiveJobCardProps {
  job: TransferJob;
  onToggle: () => void;
  onCancel: () => void;
  /** Opens the job's detail. */
  onOpen: () => void;
}

/** The job holding the queue: title, chip, progress, speed / time left / files, Pause and Cancel. */
export function ActiveJobCard({ job, onToggle, onCancel, onOpen }: ActiveJobCardProps) {
  const theme = useTheme();
  const paused = job.state === 'paused';
  const fraction = jobFraction(job);
  const files = fileCounts(job);
  const dim = theme.colors.textTertiary;

  return (
    <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
      <Pressable accessibilityRole="button" accessibilityHint="Shows the job's details" onPress={onOpen} style={styles.head}>
        <IconWell icon={job.spec.mode === 'move' ? 'move' : 'copy'} size={42} radius={12} background={theme.colors.accentSoft} color={theme.colors.accent} />
        <View style={styles.text}>
          <Text variant="headline" numberOfLines={1}>
            {jobVerb(job.spec.mode, 'ing')} {job.spec.title}
          </Text>
          <Text variant="caption" tone="tertiary" numberOfLines={1}>
            {jobRoute(job)}
          </Text>
        </View>
        <View style={[styles.chip, { backgroundColor: paused ? theme.colors.surfaceRaised : theme.colors.accentSoft }]}>
          <Text variant="caption" color={paused ? theme.colors.textSecondary : theme.colors.accent} style={{ fontFamily: theme.type.label.fontFamily }}>
            {paused ? 'Paused' : 'Running'}
          </Text>
        </View>
      </Pressable>
      <View style={styles.progress}>
        <View style={styles.amounts}>
          <Text variant="mono" style={styles.mono}>
            {formatBytes(job.bytesDone)} of {formatBytes(job.bytesTotal)}
          </Text>
          <Text variant="mono" color={paused ? theme.colors.textSecondary : theme.colors.accent} style={styles.mono}>
            {Math.floor(fraction * 100)}%
          </Text>
        </View>
        <JobProgressBar fraction={fraction} paused={paused} />
      </View>
      <StatGrid
        stats={[
          { label: 'Speed', value: paused ? '—' : formatSpeed(job.speed), color: paused ? dim : undefined },
          { label: 'Time left', value: paused ? 'Paused' : formatEta(job), color: paused ? dim : undefined },
          { label: 'Files', value: `${formatCount(files.done)}/${formatCount(files.total)}` },
        ]}
      />
      <View style={styles.buttons}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: paused }}
          onPress={onToggle}
          style={[styles.button, { backgroundColor: paused ? theme.colors.text : theme.colors.surfaceRaised }]}
        >
          <Icon name={paused ? 'play' : 'pause'} size={16} color={paused ? theme.colors.ground : theme.colors.text} strokeWidth={2.2} />
          <Text variant="label" color={paused ? theme.colors.ground : theme.colors.text}>
            {paused ? 'Resume' : 'Pause'}
          </Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onCancel} style={[styles.button, { backgroundColor: theme.colors.surfaceRaised }]}>
          <Icon name="close" size={16} color={theme.colors.danger} strokeWidth={2.2} />
          <Text variant="label" color={theme.colors.danger}>
            Cancel
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, borderRadius: 24, borderWidth: 1, gap: 14 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { flex: 1, minWidth: 0, gap: 2 },
  chip: { borderRadius: 10, paddingVertical: 4, paddingHorizontal: 10 },
  progress: { gap: 8 },
  amounts: { flexDirection: 'row', justifyContent: 'space-between' },
  mono: { fontSize: 13, lineHeight: 18 },
  buttons: { flexDirection: 'row', gap: 8 },
  button: { flex: 1, height: 44, borderRadius: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
});
