import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Touchable';
import { displayPath } from '@/features/access/utils/volumes';
import { basename } from '@/lib/files';
import { useTheme } from '@/theme';

/** Props for `FolderChoice`. */
export interface FolderChoiceProps {
  folder: string;
  onPress: () => void;
}

/** "Save to" card: the chosen folder, tap to pick another. */
export function FolderChoice({ folder, onPress }: FolderChoiceProps) {
  const theme = useTheme();
  const tone = theme.colors.kinds.folder;
  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={`Save to ${displayPath(folder)}. Change folder`}
      onPress={onPress}
      style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
    >
      <IconWell icon="folder" size={42} radius={12} background={tone.bg} color={tone.fg} iconSize={20} />
      <View style={styles.text}>
        <Text variant="caption" tone="tertiary">
          Save to
        </Text>
        <Text variant="body" numberOfLines={1}>
          {basename(folder)}
        </Text>
        <Text variant="mono" tone="tertiary" numberOfLines={1} ellipsizeMode="head">
          {displayPath(folder)}
        </Text>
      </View>
      <Text variant="callout" color={theme.colors.accent}>
        Change
      </Text>
      <Icon name="chevronRight" size={16} color={theme.colors.textTertiary} strokeWidth={2} />
    </Touchable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 20, borderWidth: 1 },
  text: { flex: 1, minWidth: 0, gap: 1 },
});
