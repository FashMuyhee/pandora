import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { PandoraMark } from '@/components/brand/PandoraMark';
import { IconButton } from '@/components/ui/IconButton';
import { Text } from '@/components/ui/Text';
import { openSearch } from '@/lib/navigation';
import { useTheme } from '@/theme';

/** Home top row, pinned above the scroller: Pandora wordmark on the left, search and settings buttons on the right. */
export function HomeHeader() {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      <View style={styles.brand}>
        <PandoraMark size={28} />
        <Text variant="title" accessibilityRole="header">
          Pandora
        </Text>
      </View>
      <View style={[styles.actions, { gap: theme.space.sm }]}>
        <IconButton icon="search" accessibilityLabel="Search" onPress={() => openSearch()} />
        <IconButton icon="settings" accessibilityLabel="Settings" onPress={() => router.push('/settings')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  actions: { flexDirection: 'row' },
});
