import { Image } from 'expo-image';
import type { DuplicateScan } from 'pandora-core';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Group } from '@/components/ui/Group';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import type { ReviewGroup } from '@/features/duplicates/types';
import { kindOf } from '@/lib/files';
import { formatBytes, plural } from '@/lib/format';
import { useTheme } from '@/theme';
import { fileUri } from '@/lib/fileUri';

/** Props for `DuplicatesCard`. */
export interface DuplicatesCardProps {
  scan: DuplicateScan | null;
  groups: ReviewGroup[];
  /** Bytes the extra copies take. */
  bytes: number;
  included: boolean;
  onToggle: () => void;
  onScan: () => void;
  onReview: () => void;
  /** The name index is loaded, so a scan can start. */
  ready: boolean;
}

/** First picture group: the kept copy, then two ticked extra copies. */
function Preview({ group }: { group: ReviewGroup }) {
  const theme = useTheme();
  const copies = [group.copies.find((c) => c.path === group.best)!, ...group.copies.filter((c) => c.path !== group.best)].slice(0, 3);
  return (
    <View style={styles.thumbs}>
      {copies.map((c, i) => (
        <View key={c.path} style={styles.thumb}>
          <Image source={{ uri: fileUri(c.path) }} recyclingKey={c.path} contentFit="cover" style={[styles.image, i > 0 && { opacity: 0.55 }]} />
          {i === 0 ? (
            <View style={[styles.keep, { backgroundColor: theme.colors.surface }]}>
              <Text variant="micro">Keep</Text>
            </View>
          ) : (
            <View style={[styles.tick, { backgroundColor: theme.colors.accent }]}>
              <Icon name="check" size={13} color={theme.colors.onPrimary} strokeWidth={3.2} />
            </View>
          )}
        </View>
      ))}
    </View>
  );
}

/** Duplicates card of the Clean tab: wasted space, a picture preview, Review (or Scan). */
export function DuplicatesCard({ scan, groups, bytes, included, onToggle, onScan, onReview, ready }: DuplicatesCardProps) {
  const done = scan?.state === 'done';
  const running = scan?.state === 'running';
  const pictures = groups.find((g) => kindOf({ name: g.name, kind: 'file' }) === 'image' && g.copies.length > 1);
  const copies = groups.reduce((n, g) => n + g.copies.length - 1, 0);
  const status = running
    ? `Scanning… ${scan.filesTotal > 0 ? Math.round((scan.filesDone / scan.filesTotal) * 100) : 0}%`
    : done
      ? groups.length > 0
        ? `${plural(copies, 'copy')} in ${plural(groups.length, 'group')}`
        : 'No duplicates found'
      : 'Not scanned yet';

  return (
    <Group style={styles.card}>
      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: included, disabled: !done }}
        accessibilityLabel={`${included ? 'Included' : 'Excluded'}: Duplicates, ${formatBytes(bytes)}`}
        disabled={!done}
        onPress={onToggle}
        style={[styles.head, { opacity: !done || included ? 1 : 0.42 }]}
      >
        <Text variant="headline">Duplicates</Text>
        <Text variant="mono" tone="secondary" style={!included && done ? styles.struck : undefined}>
          {done ? formatBytes(bytes) : '—'}
        </Text>
      </Pressable>
      {pictures && <View style={{ opacity: included ? 1 : 0.42 }}>{<Preview group={pictures} />}</View>}
      <View style={styles.foot}>
        <Text variant="subhead" tone="secondary">
          {status}
        </Text>
        <View style={styles.cta}>
          {done && groups.length > 0 ? (
            <Button label="Review" height={40} onPress={onReview} />
          ) : (
            <Button label={running ? 'Open' : done ? 'Scan again' : 'Scan'} height={40} disabled={!ready} onPress={running ? onReview : onScan} />
          )}
        </View>
      </View>
      {!done && !running && (
        <Text variant="caption" tone="tertiary">
          Compares files byte for byte; takes a few minutes on a full phone.
        </Text>
      )}
    </Group>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, gap: 12 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  struck: { textDecorationLine: 'line-through' },
  thumbs: { flexDirection: 'row', gap: 8 },
  thumb: { flex: 1 },
  image: { width: '100%', height: 92, borderRadius: 14 },
  keep: { position: 'absolute', left: 6, top: 6, borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2 },
  tick: { position: 'absolute', right: 6, top: 6, width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  foot: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  cta: { minWidth: 96 },
});
