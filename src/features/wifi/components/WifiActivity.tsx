import type { WifiLogItem } from 'pandora-core';
import { StyleSheet, View } from 'react-native';

import { Group } from '@/components/ui/Group';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { logMeta } from '../utils/wifiLabels';

/** "Activity · This session": uploads and downloads with live progress. */
export function WifiActivity({ log }: { log: WifiLogItem[] }) {
  const theme = useTheme();
  return (
    <View style={styles.root}>
      <View style={styles.head}>
        <Text variant="headline">Activity</Text>
        <Text variant="caption" tone="tertiary">
          This session
        </Text>
      </View>
      <Group>
        {log.length === 0 ? (
          <Text variant="callout" tone="tertiary" style={styles.empty}>
            Files sent or received show here
          </Text>
        ) : (
          log.map((item, i) => {
            const active = item.state === 'active';
            const tint = item.state === 'failed' ? theme.colors.danger : active ? theme.colors.accent : theme.colors.textSecondary;
            return (
              <View key={item.id} style={[styles.row, { borderBottomWidth: i === log.length - 1 ? 0 : 1, borderBottomColor: theme.colors.separator }]}>
                <Icon name={item.upload ? 'download' : 'share'} size={18} color={tint} />
                <View style={styles.text}>
                  <Text variant="body" numberOfLines={1}>
                    {item.name}
                  </Text>
                  {active && item.total > 0 && (
                    <View style={[styles.track, { backgroundColor: theme.colors.surfaceRaised }]}>
                      <View style={[styles.fill, { width: `${(item.bytes / item.total) * 100}%`, backgroundColor: theme.colors.accent }]} />
                    </View>
                  )}
                  <Text variant="mono" color={tint}>
                    {logMeta(item)}
                  </Text>
                </View>
              </View>
            );
          })
        )}
      </Group>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 10 },
  head: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', paddingHorizontal: 4 },
  empty: { padding: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  text: { flex: 1, gap: 4 },
  track: { height: 3, borderRadius: 2, overflow: 'hidden' },
  fill: { height: 3 },
});
