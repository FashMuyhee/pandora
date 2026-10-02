import type { TransferJob } from 'pandora-core';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { fileCounts, isFinished } from '@/features/transfer/utils/jobs';
import { formatBytes, formatCount } from '@/lib/format';
import { useTheme } from '@/theme';

import { formatDuration, formatSpeed, jobVerb } from '../utils/operationsFormat';
import { JobProgressBar } from './JobProgressBar';
import { OutcomeBar } from './OutcomeBar';
import { StatGrid, type Stat } from './StatGrid';

/** Props for `JobSummaryCard`. */
export interface JobSummaryCardProps {
  job: TransferJob;
  fraction: number;
  ok: number;
  failed: number;
  cancelled: number;
}

/** Big "41 of 44 files copied", an outcome (or live progress) bar and the job's figures. */
export function JobSummaryCard({ job, fraction, ok, failed, cancelled }: JobSummaryCardProps) {
  const theme = useTheme();
  const total = job.spec.items.length;
  const finished = isFinished(job);
  const files = fileCounts(job);
  const took = finished && job.startedAtMs > 0 ? job.finishedAtMs - job.startedAtMs : 0;
  const stats: Stat[] = [
    { label: jobVerb(job.spec.mode, 'past'), value: formatBytes(job.bytesDone) },
    { label: 'Failed', value: String(failed), color: failed ? theme.colors.danger : undefined },
    { label: 'Took', value: took ? formatDuration(took) : '—' },
    { label: 'Average', value: formatSpeed(job.speed) },
  ];

  return (
    <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
      <View style={styles.count}>
        <Text variant="display" tabular style={styles.big}>
          {formatCount(files.done)}
        </Text>
        <Text variant="bodyRegular" tone="secondary">
          of {formatCount(files.total)} {files.total === 1 ? 'file' : 'files'} {jobVerb(job.spec.mode, 'past').toLowerCase()}
        </Text>
      </View>
      {finished ? <OutcomeBar ok={ok} failed={failed} cancelled={cancelled} total={total} /> : <JobProgressBar fraction={fraction} paused={job.state !== 'running'} />}
      <StatGrid stats={stats} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, borderRadius: 24, borderWidth: 1, gap: 16 },
  count: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  big: { fontSize: 44, lineHeight: 48, letterSpacing: -1.6 },
});
