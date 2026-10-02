import type { InstalledApp } from 'pandora-core';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Group } from '@/components/ui/Group';
import { Text } from '@/components/ui/Text';
import { formatBytes, splitBytes } from '@/lib/format';

import { SIZE_COLORS } from '../constants';
import { appTotal, usedLine } from '../utils/apps';
import { AppSizeBar } from './AppSizeBar';

/** Props for `AppStorageCard`. */
export interface AppStorageCardProps {
  app: InstalledApp;
  /** Opens App info, where Android lets the user clear the cache. */
  onClearCache: () => void;
}

/** Storage used, split into app / data / cache, with a way to clear the cache (AppDetail artboard). */
export function AppStorageCard({ app, onClearCache }: AppStorageCardProps) {
  const { value, unit } = splitBytes(appTotal(app));
  const rows = [
    { label: 'App', note: app.splitCount > 0 ? `${app.splitCount + 1} split APKs` : 'One APK', bytes: app.appBytes, color: SIZE_COLORS.app },
    ...(app.sizesKnown
      ? [
          { label: 'Data', note: 'Accounts, downloads, settings', bytes: app.dataBytes, color: SIZE_COLORS.data },
          { label: 'Cache', note: 'Safe to clear', bytes: app.cacheBytes, color: SIZE_COLORS.cache },
        ]
      : []),
  ];
  const used = usedLine(app).split(' · ')[1];
  return (
    <Group style={styles.card}>
      <View style={styles.top}>
        <Text variant="subhead" tone="secondary">
          Storage used
        </Text>
        {used ? (
          <Text variant="caption" tone="tertiary">
            {used}
          </Text>
        ) : null}
      </View>
      <View style={styles.figure}>
        <Text variant="display" tabular style={styles.value}>
          {value}
        </Text>
        <Text variant="headline" tone="secondary">
          {unit}
        </Text>
      </View>
      <AppSizeBar app={app.appBytes} data={app.dataBytes} cache={app.cacheBytes} />
      <View>
        {rows.map((r) => (
          <View key={r.label} style={styles.row}>
            <View style={[styles.dot, { backgroundColor: r.color }]} />
            <Text variant="body" style={styles.label}>
              {r.label}
            </Text>
            <Text variant="caption" tone="tertiary">
              {r.note}
            </Text>
            <Text variant="mono" style={styles.bytes}>
              {formatBytes(r.bytes)}
            </Text>
          </View>
        ))}
      </View>
      {!app.sizesKnown && (
        <Text variant="caption" tone="tertiary">
          Data and cache sizes need Usage access.
        </Text>
      )}
      {app.sizesKnown && app.cacheBytes > 0 && (
        <>
          <Button label={`Clear cache · ${formatBytes(app.cacheBytes)}`} onPress={onClearCache} />
          <Text variant="caption" tone="tertiary">
            Android only lets an app clear its own cache, so this opens the app’s page in Settings: Storage & cache → Clear cache.
          </Text>
        </>
      )}
    </Group>
  );
}

const styles = StyleSheet.create({
  card: { padding: 18, gap: 14 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  figure: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  value: { fontSize: 44, lineHeight: 46, letterSpacing: -1.8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 34 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  label: { flex: 1, fontSize: 14 },
  bytes: { width: 76, textAlign: 'right', fontSize: 13 },
});
