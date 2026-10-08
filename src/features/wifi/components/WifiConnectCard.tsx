import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useLargeText } from '@/lib/useLargeText';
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

/** Text in this card grows with the system font size up to this much; past it the card would overflow. */
const MAX_SCALE = 1.3;

/**
 * How to connect: QR code, PIN, network and the address with Copy. The address and PIN always
 * stay on one line (shrinking to fit rather than wrapping or clipping, since people type them),
 * and with large system text the QR sits above the PIN instead of beside it.
 */
export function WifiConnectCard({ running, url, pin, network, qr, copied, onCopy }: WifiConnectCardProps) {
  const theme = useTheme();
  const stacked = useLargeText();
  return (
    <View accessibilityLabel="How to connect" style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
      <View style={stacked ? styles.topStacked : styles.top}>
        <WifiQr rows={qr} size={112} dimmed={!running} />
        <View style={stacked ? styles.sideStacked : styles.side}>
          <Text variant="micro" tone="tertiary">
            PIN
          </Text>
          <Text variant="mono" style={styles.pin} selectable={running} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={MAX_SCALE}>
            {spacedPin(running ? pin : '')}
          </Text>
          <Text variant="caption" tone="tertiary">
            Asked once per browser
          </Text>
          <Text variant="micro" tone="tertiary" style={styles.netLabel}>
            NETWORK
          </Text>
          <Text variant="callout" numberOfLines={2}>
            {network || 'Same Wi-Fi as this phone'}
          </Text>
        </View>
      </View>
      <View style={[styles.url, { backgroundColor: theme.colors.control }]}>
        <Text
          variant="mono"
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.5}
          maxFontSizeMultiplier={MAX_SCALE}
          selectable={running}
          color={running ? theme.colors.text : theme.colors.textTertiary}
          style={[styles.urlText, !running && styles.struck]}
        >
          {url || 'http://—'}
        </Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Copy address" disabled={!running} onPress={onCopy} hitSlop={6} style={styles.copy}>
          <Icon name={copied ? 'check' : 'copy'} size={16} color={copied ? theme.colors.success : theme.colors.text} />
          <Text variant="callout" maxFontSizeMultiplier={MAX_SCALE}>
            {copied ? 'Copied' : 'Copy'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 24, borderWidth: 1, padding: 16, gap: 14 },
  top: { flexDirection: 'row', gap: 16, alignItems: 'center' },
  topStacked: { gap: 14, alignItems: 'center' },
  side: { flex: 1, gap: 2 },
  sideStacked: { alignSelf: 'stretch', gap: 2 },
  pin: { fontSize: 26, lineHeight: 32, letterSpacing: 2 },
  netLabel: { marginTop: 10 },
  // minHeight, not height: the row grows with the system font size instead of clipping the address.
  url: { minHeight: 48, borderRadius: 14, flexDirection: 'row', alignItems: 'center', paddingLeft: 14, paddingRight: 8, paddingVertical: 6, gap: 8 },
  // Own line height: the mono token's 16 is too tight for 14 px text once it scales up.
  urlText: { flex: 1, fontSize: 14, lineHeight: 20 },
  struck: { textDecorationLine: 'line-through' },
  copy: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, minHeight: 36 },
});
