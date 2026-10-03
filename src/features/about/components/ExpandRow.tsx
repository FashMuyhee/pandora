import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/ui/Icon';
import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `ExpandRow`. */
export interface ExpandRowProps {
  title: string;
  sub?: string;
  /** Leading icon well; omitted for licence rows. */
  icon?: IconName;
  /** Right-aligned mono label (a licence id). */
  trailing?: string;
  open: boolean;
  onToggle: () => void;
  /** Shown under the row while open. */
  children: ReactNode;
  last?: boolean;
}

/** A settings-style row that opens its details in place (About: What's new, Privacy, licences). */
export function ExpandRow({ title, sub, icon, trailing, open, onToggle, children, last }: ExpandRowProps) {
  const theme = useTheme();
  return (
    <View style={{ borderBottomWidth: last ? 0 : 1, borderBottomColor: theme.colors.separator }}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={onToggle}
        style={({ pressed }) => [styles.row, pressed && { backgroundColor: theme.colors.pressed }]}
      >
        {icon && <IconWell icon={icon} size={36} radius={10} iconSize={18} background={theme.colors.surfaceRaised} color={theme.colors.text} />}
        <View style={styles.text}>
          <Text variant="body">{title}</Text>
          {sub && (
            <Text variant="caption" tone="tertiary">
              {sub}
            </Text>
          )}
        </View>
        {trailing && (
          <Text variant="mono" tone="secondary">
            {trailing}
          </Text>
        )}
        <View style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }}>
          <Icon name="chevronDown" size={18} color={theme.colors.textTertiary} />
        </View>
      </Pressable>
      {open && <View style={styles.body}>{children}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 10 },
  text: { flex: 1, gap: 2 },
  body: { paddingHorizontal: 16, paddingBottom: 14, gap: 8 },
});
