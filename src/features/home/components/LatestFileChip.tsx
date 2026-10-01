import { StyleSheet, View } from 'react-native';

import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { basename, kindIcon, kindOf } from '@/lib/files';
import { useTheme } from '@/theme';

/** Small pill naming a file with its kind icon (newest document on the Documents tile). */
export function LatestFileChip({ path }: { path: string }) {
  const theme = useTheme();
  const name = basename(path);
  const kind = kindOf({ name, kind: 'file' });
  const tone = theme.colors.kinds[kind];
  return (
    <View accessibilityLabel={`Newest: ${name}`} style={[styles.chip, { backgroundColor: theme.colors.surfaceRaised }]}>
      <IconWell icon={kindIcon[kind]} size={18} radius={9} iconSize={11} background={tone.bg} color={tone.fg} />
      <Text variant="micro" tone="secondary" numberOfLines={1} style={styles.name}>
        {name}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: { flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 4, paddingRight: 8, height: 26, borderRadius: 13 },
  name: { flexShrink: 1 },
});
