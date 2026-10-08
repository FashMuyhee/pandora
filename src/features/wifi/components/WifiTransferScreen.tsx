import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton } from '@/components/ui/BackButton';
import { Button } from '@/components/ui/Button';
import { StatusDot } from '@/components/ui/StatusDot';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { useWifiTransfer } from '../hooks/useWifiTransfer';
import { WifiActivity } from './WifiActivity';
import { WifiClientCard } from './WifiClientCard';
import { WifiConnectCard } from './WifiConnectCard';

const ERRORS: Record<string, string> = {
  noWifi: 'Connect this phone to Wi-Fi (or turn on its hotspot), then start again.',
  port: "Couldn't open a port for the server. Try again in a moment.",
};

/** Wi-Fi transfer (WifiTransfer artboard): address, PIN and QR, the connected browser, activity. */
export function WifiTransferScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const w = useWifiTransfer();
  const { running } = w.status;
  const client = w.status.clients[0];
  const status = running ? 'Running · open it on the same Wi-Fi' : w.error ? ERRORS[w.error] ?? 'Stopped' : 'Not running · tap Start server to share over Wi-Fi';

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.ground }]}>
      <View style={[styles.bar, { paddingTop: insets.top + 16, height: insets.top + 64 }]}>
        <BackButton />
      </View>
      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 110 }]}>
        <Text variant="largeTitle" accessibilityRole="header">
          Wi-Fi transfer
        </Text>
        <View style={styles.status} accessibilityLiveRegion="polite">
          <StatusDot color={running ? theme.colors.success : theme.colors.textTertiary} />
          <Text variant="callout" tone="secondary" style={styles.statusText}>
            {status}
          </Text>
        </View>
        <WifiConnectCard running={running} url={w.status.url} pin={w.status.pin} network={w.status.network} qr={w.qr} copied={w.copied} onCopy={w.copy} />
        {running && client && <WifiClientCard client={client} />}
        <WifiActivity log={w.status.log} />
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16, backgroundColor: theme.colors.ground }]}>
        <Button label={running ? 'Stop server' : 'Start server'} variant={running ? 'secondary' : 'primary'} onPress={running ? w.stop : w.start} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  bar: { paddingLeft: 8, justifyContent: 'center' },
  body: { paddingHorizontal: 20, gap: 16 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: -6 },
  statusText: { flex: 1 },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 10 },
});
