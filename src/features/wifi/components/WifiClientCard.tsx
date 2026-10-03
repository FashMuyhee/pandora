import type { WifiClient } from 'pandora-core';
import { StyleSheet, View } from 'react-native';

import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { browserName, connectedFor } from '../utils/wifiLabels';

/** The browser using the transfer most recently: name, IP and how long it's been connected. */
export function WifiClientCard({ client }: { client: WifiClient }) {
  const theme = useTheme();
  return (
    <View style={[styles.row, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
      <IconWell icon="wifi" size={40} radius={12} background={theme.colors.successSoft} color={theme.colors.success} />
      <View style={styles.text}>
        <Text variant="body">{browserName(client.agent)}</Text>
        <Text variant="mono" tone="tertiary">
          {client.ip} · {connectedFor(client.sinceMs)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 20, borderWidth: 1 },
  text: { flex: 1, gap: 2 },
});
