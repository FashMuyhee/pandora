import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { JobSummaryCard } from '@/features/operations/components/JobSummaryCard';
import { ProblemList } from '@/features/operations/components/ProblemList';
import { RouteCard } from '@/features/operations/components/RouteCard';
import { ScreenTitle } from '@/features/operations/components/ScreenTitle';
import { useJobDetail } from '@/features/operations/hooks/useJobDetail';
import { jobStatus, jobVerb, routeTail } from '@/features/operations/utils/operationsFormat';
import { isFinished } from '@/features/transfer/utils/jobs';
import { plural } from '@/lib/format';
import { goBack } from '@/lib/navigation';
import { useTheme } from '@/theme';

/** Job detail (JobDetail artboard): outcome, figures, route, problem files and Retry. */
export default function JobDetailScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const detail = useJobDetail(id);
  const { job } = detail;

  if (!job) {
    return (
      <View style={[styles.fill, { backgroundColor: theme.colors.ground }]}>
        <ScreenTitle crumb="Operations" title="Job not found" summary="It was removed from the list." />
      </View>
    );
  }

  const finished = isFinished(job);
  const statusColor = finished ? (detail.failed ? theme.colors.danger : job.state === 'done' ? theme.colors.success : undefined) : undefined;
  return (
    <View style={[styles.fill, { backgroundColor: theme.colors.ground }]}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}>
        <ScreenTitle
          crumb="Operations"
          title={`${jobVerb(job.spec.mode, 'base')} to ${routeTail(job.spec.to)}`}
          summary={jobStatus(job, detail.fraction)}
          summaryColor={statusColor}
        />
        <View collapsable={false} style={styles.body}>
          <JobSummaryCard job={job} fraction={detail.fraction} ok={detail.ok} failed={detail.failed} cancelled={detail.cancelled} />
          <RouteCard from={job.spec.from} to={job.spec.to} />
          <ProblemList problems={detail.problems} />
          {job.state === 'running' && job.currentName !== '' && (
            <Text variant="caption" tone="tertiary" numberOfLines={1}>
              Now: {job.currentName}
            </Text>
          )}
          <View collapsable={false} style={styles.actions}>
            {finished && detail.problems.length > 0 && <Button label={`Retry ${plural(detail.problems.length, 'item')}`} icon="refresh" onPress={detail.retry} />}
            <Button label="Done · back to Operations" variant="secondary" onPress={goBack} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  body: { paddingHorizontal: 20, paddingTop: 16, gap: 12 },
  actions: { gap: 8, paddingTop: 8 },
});
