import { Pressable, StyleSheet, View } from 'react-native';

import type { IconName } from '@/components/ui/Icon';
import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `BackupActionRow`. */
export interface BackupActionRowProps {
  icon: IconName;
  title: string;
  /** Status under the title. */
  sub: string;
  subError?: boolean;
  action: string;
  onPress: () => void;
  disabled?: boolean;
  last?: boolean;
}

/** A row with a title, a status line and a pill button (Export / Restore). */
export function BackupActionRow({ icon, title, sub, subError, action, onPress, disabled, last }: BackupActionRowProps) {
  const theme = useTheme();
  return (
    <View style={[styles.row, { borderBottomWidth: last ? 0 : 1, borderBottomColor: theme.colors.separator }]}>
      <IconWell icon={icon} size={36} radius={10} iconSize={18} background={theme.colors.surfaceRaised} color={theme.colors.text} />
      <View style={styles.text}>
        <Text variant="body">{title}</Text>
        <Text variant="caption" color={subError ? theme.colors.danger : theme.colors.textTertiary}>
          {sub}
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        onPress={onPress}
        style={({ pressed }) => [styles.button, { backgroundColor: theme.colors.primary, opacity: disabled ? 0.4 : pressed ? 0.85 : 1 }]}
      >
        <Text variant="callout" color={theme.colors.onPrimary}>
          {action}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 66, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 10 },
  text: { flex: 1, gap: 2 },
  button: { height: 34, paddingHorizontal: 14, borderRadius: 17, justifyContent: 'center' },
});
