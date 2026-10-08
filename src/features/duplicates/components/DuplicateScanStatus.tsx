import type { DuplicateScan } from 'pandora-core';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { formatBytes, formatCount } from '@/lib/format';
import { useTheme } from '@/theme';

/** Props for `DuplicateScanStatus`. */
export interface DuplicateScanStatusProps {
  scan: DuplicateScan | null;
  /** The name index is loaded, so a scan can start. */
  ready: boolean;
  /** Files came back since the scan (e.g. Undo). */
  stale: boolean;
  /** Groups left to review. */
  groups: number;
  /** Bytes the last clean-up freed, or null when nothing was cleaned since the user's own scan. */
  freed: number | null;
  onScan: () => void;
  onCancel: () => void;
}

/**
 * Everything around the results: the first Scan button, live progress with Cancel, "no
 * duplicates" (or "all cleared" after a clean-up), and a nudge to rescan. Renders nothing while there are results and nothing to say.
 */
export function DuplicateScanStatus({ scan, ready, stale, groups, freed, onScan, onCancel }: DuplicateScanStatusProps) {
  const theme = useTheme();
  if (scan?.state === 'running') {
    const pct = scan.bytesTotal > 0 ? Math.min(100, Math.round((scan.bytesDone / scan.bytesTotal) * 100)) : 0;
    const what = scan.phase === 1 ? 'Comparing files' : 'Checking matches byte for byte';
    return (
      <View style={styles.box}>
        <Text variant="callout">{what}…</Text>
        <View style={[styles.track, { backgroundColor: theme.colors.control }]}>
          <View style={[styles.fill, { width: `${pct}%`, backgroundColor: theme.colors.accent }]} />
        </View>
        <View style={styles.row}>
          <Text variant="caption" tone="tertiary" tabular>
            {formatCount(scan.filesDone)} of {formatCount(scan.filesTotal)} files · {formatBytes(scan.bytesDone)}
          </Text>
          <Pressable accessibilityRole="button" onPress={onCancel} hitSlop={8}>
            <Text variant="callout" color={theme.colors.danger}>
              Cancel
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }
  if (!scan || scan.state !== 'done') {
    return (
      <View style={styles.box}>
        <Text variant="callout" tone="secondary">
          {scan?.state === 'cancelled'
            ? 'Scan stopped.'
            : 'Find identical photos, videos and documents across your storage. Files are compared byte for byte, so only true copies are listed.'}
        </Text>
        <Button label={ready ? 'Scan for duplicates' : 'Preparing…'} disabled={!ready} onPress={onScan} />
      </View>
    );
  }
  if (groups === 0) {
    return (
      <View style={styles.box}>
        <Text variant="callout" tone="secondary">
          {freed
            ? `All duplicates cleared · ${formatBytes(freed)} freed. The extra copies are in the Trash until you empty it.`
            : 'No duplicates found. Every file over 100 KB is one of a kind.'}
        </Text>
        <Button label="Scan again" variant="secondary" onPress={onScan} />
      </View>
    );
  }
  if (stale) {
    return (
      <Pressable accessibilityRole="button" onPress={onScan} style={[styles.stale, { backgroundColor: theme.colors.control }]}>
        <Text variant="caption" tone="secondary">
          Files changed since the scan · Tap to scan again
        </Text>
      </Pressable>
    );
  }
  return null;
}

const styles = StyleSheet.create({
  box: { gap: 14, paddingTop: 18 },
  track: { height: 4, borderRadius: 2, overflow: 'hidden' },
  fill: { height: 4, borderRadius: 2 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stale: { marginTop: 14, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});
