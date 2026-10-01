import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Group } from '@/components/ui/Group';
import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `AllFilesPromoCard`. */
export interface AllFilesPromoCardProps {
  /** Opens the system All files access page. */
  onAllow: () => void;
}

/** Card asking the user to turn on All files access, shown while browsing picked folders only. */
export function AllFilesPromoCard({ onAllow }: AllFilesPromoCardProps) {
  const theme = useTheme();
  return (
    <Group style={styles.card}>
      <View style={styles.header}>
        <IconWell icon="folderCheck" size={36} radius={12} iconSize={18} background={theme.colors.accentSoft} color={theme.colors.accent} />
        <Text variant="headline" style={styles.flex}>
          Browse every folder
        </Text>
      </View>
      <Text variant="subhead" tone="secondary" style={styles.body}>
        Turn on All files access to browse, copy and clean everything on this phone and your SD card.
      </Text>
      <Button label="Allow all files access" onPress={onAllow} />
    </Group>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, gap: 10 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  flex: { flex: 1 },
  body: { lineHeight: 19 },
});
