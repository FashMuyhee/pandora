import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { qrPath } from '../utils/qrPath';

/** Props for `WifiQr`. */
export interface WifiQrProps {
  rows: string[];
  size: number;
  /** Faded while the server is stopped. */
  dimmed?: boolean;
}

/** The address as a QR code on a white tile (dark-on-light always, so every camera reads it). */
export function WifiQr({ rows, size, dimmed }: WifiQrProps) {
  const n = rows.length || 1;
  return (
    <View accessibilityRole="image" accessibilityLabel="QR code for the transfer address" style={[styles.tile, { width: size + 20, height: size + 20, opacity: dimmed ? 0.25 : 1 }]}>
      {rows.length > 0 && (
        <Svg width={size} height={size} viewBox={`0 0 ${n} ${n}`}>
          <Path d={qrPath(rows)} fill="#0A0A0C" />
        </Svg>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { backgroundColor: '#FFFFFF', borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
