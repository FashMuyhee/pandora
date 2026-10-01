import { Pressable, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/ui/Icon';
import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Touchable';
import { useTheme } from '@/theme';

/** Trailing control of a row: a round icon button or a "View" pill. */
export type JobRowAction = { kind: 'icon'; icon: IconName; label: string; onPress: () => void } | { kind: 'link'; label: string; onPress: () => void };

/** Props for `JobRow`. */
export interface JobRowProps {
  name: string;
  meta: string;
  icon: IconName;
  /** Icon colours. */
  fg: string;
  bg: string;
  /** Overrides the meta colour (red for failures). */
  metaColor?: string;
  /** Tapping the row (opens the detail). */
  onPress?: () => void;
  action?: JobRowAction;
  /** Draw the separator under the row. */
  separator: boolean;
}

/** 60 px queue row: tinted icon, title, mono meta line and an optional trailing action. */
export function JobRow({ name, meta, icon, fg, bg, metaColor, onPress, action, separator }: JobRowProps) {
  const theme = useTheme();
  return (
    <Touchable
      accessibilityRole="button"
      disabled={!onPress}
      onPress={onPress}
      style={[styles.row, separator && { borderBottomWidth: 1, borderBottomColor: theme.colors.separator }]}
    >
      <IconWell icon={icon} size={40} radius={12} background={bg} color={fg} iconSize={19} />
      <View style={styles.text}>
        <Text variant="body" numberOfLines={1}>
          {name}
        </Text>
        <Text variant="mono" tone="tertiary" color={metaColor} numberOfLines={1}>
          {meta}
        </Text>
      </View>
      {action?.kind === 'icon' && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={action.label}
          hitSlop={4}
          onPress={action.onPress}
          style={({ pressed }) => [styles.round, { backgroundColor: pressed ? theme.colors.surfaceRaised : theme.colors.control }]}
        >
          <Icon name={action.icon} size={16} color={theme.colors.text} strokeWidth={2} />
        </Pressable>
      )}
      {action?.kind === 'link' && (
        <Pressable accessibilityRole="button" onPress={action.onPress} style={[styles.link, { backgroundColor: theme.colors.control }]}>
          <Text variant="callout" style={{ fontFamily: theme.type.label.fontFamily }}>
            {action.label}
          </Text>
          <Icon name="chevronRight" size={14} color={theme.colors.textSecondary} strokeWidth={2} />
        </Pressable>
      )}
    </Touchable>
  );
}

const styles = StyleSheet.create({
  row: { height: 60, flexDirection: 'row', alignItems: 'center', gap: 14 },
  text: { flex: 1, minWidth: 0, gap: 3 },
  round: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  link: { height: 34, paddingHorizontal: 12, borderRadius: 17, flexDirection: 'row', alignItems: 'center', gap: 4 },
});
