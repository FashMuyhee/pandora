import type { InstalledApp } from 'pandora-core';
import { memo } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { formatBytes } from '@/lib/format';
import { openAppDetail } from '@/lib/navigation';
import { useTheme } from '@/theme';

import { appTotal, usedLine } from '../utils/apps';
import { AppIconView } from './AppIconView';
import { AppSizeBar } from './AppSizeBar';

/** Props for `AppRow`. */
export interface AppRowProps {
  app: InstalledApp;
  expanded: boolean;
  /** This app's APK is being backed up. */
  busy: boolean;
  onToggle: (pkg: string) => void;
  onBackup: (app: InstalledApp) => void;
  onUninstall: (app: InstalledApp) => void;
}

/** An app with its size; expands to the app / data / cache split and actions (AppManager artboard). */
export const AppRow = memo(function AppRow({ app, expanded, busy, onToggle, onBackup, onUninstall }: AppRowProps) {
  const theme = useTheme();
  const pill = [styles.pill, { borderColor: theme.colors.border }];
  return (
    <View style={[styles.card, { backgroundColor: expanded ? theme.colors.surface : 'transparent', borderColor: expanded ? theme.colors.border : 'transparent' }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={`${app.label}, ${formatBytes(appTotal(app))}`}
        onPress={() => onToggle(app.packageName)}
        style={styles.row}
      >
        <AppIconView pkg={app.packageName} size={42} />
        <View style={styles.text}>
          <Text variant="body" numberOfLines={1}>
            {app.label}
          </Text>
          <Text variant="caption" tone="tertiary" numberOfLines={1}>
            {usedLine(app)}
          </Text>
        </View>
        <Text variant="mono" style={styles.size}>
          {formatBytes(appTotal(app))}
        </Text>
        <Icon name={expanded ? 'chevronUp' : 'chevronDown'} size={16} color={theme.colors.textTertiary} strokeWidth={2} />
      </Pressable>
      {expanded && (
        <View style={styles.details}>
          <AppSizeBar app={app.appBytes} data={app.dataBytes} cache={app.cacheBytes} />
          <Text variant="mono" tone="secondary" style={styles.split}>
            App {formatBytes(app.appBytes)}
            {app.sizesKnown ? `   Data ${formatBytes(app.dataBytes)}   Cache ${formatBytes(app.cacheBytes)}` : ''}
          </Text>
          <View style={styles.actions}>
            <Pressable accessibilityRole="button" disabled={busy} onPress={() => onBackup(app)} style={pill}>
              {busy ? <ActivityIndicator size="small" color={theme.colors.text} /> : <Icon name="download" size={14} color={theme.colors.text} strokeWidth={2} />}
              <Text variant="callout">Backup APK</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => onUninstall(app)} style={[styles.pill, { borderColor: theme.colors.dangerSoft }]}>
              <Text variant="callout" color={theme.colors.danger}>
                Uninstall
              </Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => openAppDetail(app.packageName)} style={[styles.pill, { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary }]}>
              <Text variant="callout" color={theme.colors.onPrimary} style={{ fontFamily: theme.type.label.fontFamily }}>
                Details
              </Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  card: { borderRadius: 20, borderWidth: 1, marginBottom: 2 },
  row: { height: 64, paddingHorizontal: 8, flexDirection: 'row', alignItems: 'center', gap: 14 },
  text: { flex: 1, minWidth: 0, gap: 3 },
  size: { fontSize: 13 },
  details: { paddingLeft: 64, paddingRight: 12, paddingBottom: 14, paddingTop: 2, gap: 12 },
  split: { fontSize: 11 },
  actions: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  pill: { height: 36, paddingHorizontal: 12, borderRadius: 18, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
});
