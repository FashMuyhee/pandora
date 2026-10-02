import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Group } from '@/components/ui/Group';
import { Text } from '@/components/ui/Text';
import { formatBytes } from '@/lib/format';
import { useTheme } from '@/theme';

import { useChecksums } from '../hooks/useChecksums';
import { ALGORITHMS, jobFraction } from '../utils/checksums';
import { ChecksumRow } from './ChecksumRow';

/** Props for `ChecksumSection`. */
export interface ChecksumSectionProps {
  /** The file to hash. */
  path: string;
}

const STATUS = { running: 'Computing', done: 'Done', cancelled: 'Cancelled', failed: 'Couldn’t read' } as const;

/**
 * Checksums in the details sheet (Properties artboard): MD5, SHA-1 and SHA-256 from one native
 * read, with progress and Cancel, Copy per digest, and Compare with clipboard.
 */
export function ChecksumSection({ path }: ChecksumSectionProps) {
  const theme = useTheme();
  const sums = useChecksums(path);
  const { job } = sums;
  const running = job?.state === 'running';
  const done = job?.state === 'done';
  const pct = job ? Math.round(jobFraction(job) * 100) : 0;

  return (
    <View style={styles.root}>
      <View style={styles.head}>
        <Text variant="callout" tone="secondary" accessibilityRole="header">
          Checksums
        </Text>
        {done && (
          <Pressable accessibilityRole="button" onPress={() => void sums.compareClipboard()} hitSlop={8}>
            <Text variant="callout" color={theme.colors.accent}>
              Compare with clipboard
            </Text>
          </Pressable>
        )}
      </View>
      <Group bordered={false}>
        {ALGORITHMS.map((a, i) => (
          <ChecksumRow
            key={a.key}
            label={a.label}
            digest={done ? job[a.key] : ''}
            status={!job ? 'Not computed' : sums.matched === a.key ? 'Matches clipboard' : STATUS[job.state]}
            matched={sums.matched === a.key}
            copied={sums.copied === a.key}
            onCopy={() => sums.copy(a.key)}
            last={i === ALGORITHMS.length - 1}
          />
        ))}
      </Group>
      {running ? (
        <View style={styles.progress}>
          <View style={[styles.track, { backgroundColor: theme.colors.control }]}>
            <View style={[styles.fill, { width: `${pct}%`, backgroundColor: theme.colors.accent }]} />
          </View>
          <View style={styles.progressRow}>
            <Text variant="caption" tone="tertiary" tabular>
              {formatBytes(job.bytesDone)} of {formatBytes(job.bytesTotal)} · {pct}%
            </Text>
            <Pressable accessibilityRole="button" onPress={sums.cancel} hitSlop={8}>
              <Text variant="callout" color={theme.colors.danger}>
                Cancel
              </Text>
            </Pressable>
          </View>
        </View>
      ) : (
        !done && <Button label={job ? 'Compute again' : 'Compute'} variant="secondary" height={44} onPress={sums.compute} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 10 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  progress: { gap: 8 },
  track: { height: 4, borderRadius: 2, overflow: 'hidden' },
  fill: { height: 4, borderRadius: 2 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
