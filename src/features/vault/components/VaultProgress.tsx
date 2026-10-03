import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomBar } from '@/components/layout/BottomBar';
import { ProgressRing } from '@/components/feedback/ProgressRing';
import { Text } from '@/components/ui/Text';

import type { VaultProgress as Progress } from '../hooks/useVaultBrowser';

/** Floating bar while files are encrypted in or decrypted out. */
export function VaultProgress({ progress }: { progress: Progress }) {
  const insets = useSafeAreaInsets();
  return (
    <BottomBar bottom={insets.bottom + 24} accessibilityLabel={progress.label} style={styles.bar}>
      <ProgressRing value={progress.fraction} size={36} />
      <View style={styles.text}>
        <Text variant="label">{progress.label}</Text>
        <Text variant="caption" tone="tertiary">
          Keeps going if you leave Pandora
        </Text>
      </View>
    </BottomBar>
  );
}

const styles = StyleSheet.create({
  bar: { height: 68, borderRadius: 34, gap: 12, paddingHorizontal: 16 },
  text: { flex: 1, gap: 2 },
});
