import { StyleSheet, View } from 'react-native';

import { PandoraMark } from '@/components/brand/PandoraMark';
import { Text } from '@/components/ui/Text';
import { brand } from '@/theme/brand';

/** Large animated Pandora logo + name on the Welcome screen. */
export function Wordmark() {
  return (
    <View style={styles.row}>
      <PandoraMark size={52} animated style={styles.mark} />
      <Text variant="display" style={styles.name} accessibilityRole="header">
        Pandora
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  mark: { boxShadow: `0 12px 28px ${brand.mint}40` },
  name: { fontSize: 44, lineHeight: 48, letterSpacing: -2 },
});
