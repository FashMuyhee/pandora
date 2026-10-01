import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { IconButton } from '@/components/ui/IconButton';
import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { openSearch } from '@/lib/navigation';
import { useTheme } from '@/theme';

/** Home top row: Pandora wordmark on the left, search and settings buttons on the right. */
export function HomeHeader() {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      <View style={styles.brand}>
        <IconWell icon="logo" size={26} radius={theme.radius.sm} iconSize={16} strokeWidth={2.4} background={theme.colors.accent} color={theme.colors.onPrimary} />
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
