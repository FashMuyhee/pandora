import { Image } from 'expo-image';
import type { ApkInfo } from 'pandora-core';
import { StyleSheet, View } from 'react-native';

import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `ApkHeader`. */
export interface ApkHeaderProps {
  info: ApkInfo;
  /** "app.apk · Download". */
  fileLine: string;
  chips: string[];
}

/** App icon, name, package and file, then mono chips (version, size, Android, ABIs). */
export function ApkHeader({ info, fileLine, chips }: ApkHeaderProps) {
  const theme = useTheme();
  const tone = theme.colors.kinds.apk;
  return (
    <View style={styles.box}>
      {info.iconPath ? (
        <Image source={{ uri: `file://${info.iconPath}` }} style={styles.icon} contentFit="contain" />
      ) : (
        <IconWell icon="apk" size={88} radius={24} iconSize={40} background={tone.bg} color={tone.fg} />
      )}
      <Text variant="title" style={styles.center}>
        {info.label}
      </Text>
      <Text variant="mono" tone="secondary" style={styles.center}>
        {info.packageName}
      </Text>
      <Text variant="caption" tone="tertiary" numberOfLines={1} style={styles.center}>
        {fileLine}
      </Text>
      <View style={styles.chips}>
        {chips.map((c) => (
          <View key={c} style={[styles.chip, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
            <Text variant="mono" tone="secondary" style={styles.chipText}>
              {c}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', gap: 4 },
  icon: { width: 88, height: 88, marginBottom: 8 },
  center: { textAlign: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, marginTop: 12 },
  chip: { height: 28, paddingHorizontal: 10, borderRadius: 14, borderWidth: 1, justifyContent: 'center' },
  chipText: { fontSize: 11 },
});
