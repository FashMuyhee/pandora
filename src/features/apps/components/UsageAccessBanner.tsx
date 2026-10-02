import { getAppManager } from 'pandora-core';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Group } from '@/components/ui/Group';
import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Asks for Usage access, which Android requires for data / cache sizes and "last used". */
export function UsageAccessBanner() {
  const theme = useTheme();
  return (
    <Group style={styles.card}>
      <View style={styles.row}>
        <IconWell icon="chip" size={36} radius={11} background={theme.colors.accentSoft} color={theme.colors.accent} iconSize={18} />
        <View style={styles.text}>
          <Text variant="body" style={{ fontFamily: theme.type.label.fontFamily }}>
            See full app sizes
          </Text>
          <Text variant="caption" tone="tertiary">
            Turn on Usage access for Pandora to show data, cache and when each app was last used. Until then, sizes are the app files only.
          </Text>
        </View>
      </View>
      <Button label="Open Usage access" variant="accent" height={44} onPress={() => getAppManager().openUsageAccessSettings()} />
    </Group>
  );
}

const styles = StyleSheet.create({
  card: { padding: 14, gap: 12 },
  row: { flexDirection: 'row', gap: 12 },
  text: { flex: 1, gap: 2 },
});
