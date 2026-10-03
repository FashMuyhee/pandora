import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { spacedPin } from '../utils/wifiLabels';
import { WifiQr } from './WifiQr';

/** Props for `WifiConnectCard`. */
export interface WifiConnectCardProps {
  running: boolean;
  url: string;
  pin: string;
  network: string;
  qr: string[];
  copied: boolean;
  onCopy: () => void;
}

/** How to connect: QR code, PIN, network and the address with Copy. */
export function WifiConnectCard({ running, url, pin, network, qr, copied, onCopy }: WifiConnectCardProps) {
  const theme = useTheme();
  return (
    <View accessibilityLabel="How to connect" style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
      <View style={styles.top}>
        <WifiQr rows={qr} size={112} dimmed={!running} />
        <View style={styles.side}>
          <Text variant="micro" tone="tertiary">
            PIN
          </Text>
          <Text variant="mono" style={styles.pin} selectable={running}>
            {spacedPin(running ? pin : '')}
          </Text>
          <Text variant="caption" tone="tertiary">
            Asked once per browser
          </Text>
          <Text variant="micro" tone="tertiary" style={styles.netLabel}>
            NETWORK
          </Text>
          <Text variant="callout" numberOfLines={1}>
            {network || 'Same Wi-Fi as this phone'}
          </Text>
        </View>
      </View>
      <View style={[styles.url, { backgroundColor: theme.colors.control }]}>
        <Text
          variant="mono"
          numberOfLines={1}
          selectable={running}
          color={running ? theme.colors.text : theme.colors.textTertiary}
          style={[styles.urlText, !running && styles.struck]}
        >
          {url || 'http://—'}
        </Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Copy address" disabled={!running} onPress={onCopy} hitSlop={6} style={styles.copy}>
          <Icon name={copied ? 'check' : 'copy'} size={16} color={copied ? theme.colors.success : theme.colors.text} />
          <Text variant="callout">{copied ? 'Copied' : 'Copy'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 24, borderWidth: 1, padding: 16, gap: 14 },
  top: { flexDirection: 'row', gap: 16, alignItems: 'center' },
  side: { flex: 1, gap: 2 },
  pin: { fontSize: 26, lineHeight: 32, letterSpacing: 2 },
  netLabel: { marginTop: 10 },
  url: { height: 48, borderRadius: 14, flexDirection: 'row', alignItems: 'center', paddingLeft: 14, paddingRight: 8, gap: 8 },
  urlText: { flex: 1, fontSize: 14 },
  struck: { textDecorationLine: 'line-through' },
  copy: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, height: 36 },
});
