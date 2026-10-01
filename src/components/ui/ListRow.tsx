import type { ReactNode } from 'react';
import { StyleSheet, View, type AccessibilityRole } from 'react-native';

import { useTheme } from '@/theme';

import { Icon } from './Icon';
import { Text } from './Text';
import { Touchable } from './Touchable';

/** Props for `ListRow`. */
export interface ListRowProps {
  title: string;
  subtitle?: string;
  /** Leading visual, usually an `IconWell` or `Icon`. */
  leading?: ReactNode;
  /** Trailing content (status, value, pill). Drawn before the chevron. */
  trailing?: ReactNode;
  /** Show a trailing chevron (navigates somewhere). */
  chevron?: boolean;
  /** Makes the row pressable; without it the row is static. */
  onPress?: () => void;
  /** Last row in its group: no bottom separator. */
  last?: boolean;
  /** Minimum row height in px (default 56). */
  minHeight?: number;
  /** Fade the row (features that aren't built yet). */
  dimmed?: boolean;
  /** Use the semibold label font for the title. */
  strongTitle?: boolean;
  /** Danger tone colours the title red (destructive actions). */
  tone?: 'default' | 'danger';
  accessibilityLabel?: string;
  accessibilityRole?: AccessibilityRole;
}

/**
 * Standard grouped-list row: leading visual, title over an optional subtitle, trailing content
 * and chevron, with a separator. Used by Settings, Tools, granted folders and sheet menus.
 */
export function ListRow({
  title,
  subtitle,
  leading,
  trailing,
  chevron,
  onPress,
  last,
  minHeight = 56,
  dimmed,
  strongTitle,
  tone = 'default',
  accessibilityLabel,
  accessibilityRole = 'button',
}: ListRowProps) {
  const theme = useTheme();
  const style = [
    styles.row,
    {
      minHeight,
      borderBottomWidth: last ? 0 : 1,
      borderBottomColor: theme.colors.separator,
      opacity: dimmed ? 0.6 : 1,
    },
  ];
  const label = accessibilityLabel ?? (subtitle ? `${title}, ${subtitle}` : title);
  const content = (
    <>
      {leading}
      <View style={styles.text}>
        <Text
          variant="body"
          numberOfLines={1}
          color={tone === 'danger' ? theme.colors.danger : undefined}
          style={strongTitle ? { fontFamily: theme.type.label.fontFamily } : undefined}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text variant="caption" tone="tertiary" numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {trailing}
      {chevron && <Icon name="chevronRight" size={16} color={theme.colors.textTertiary} strokeWidth={2} />}
    </>
  );

  if (!onPress) {
    return (
      <View accessible accessibilityLabel={label} style={style}>
        {content}
      </View>
    );
  }
  return (
    <Touchable accessibilityRole={accessibilityRole} accessibilityLabel={label} onPress={onPress} style={style}>
      {content}
    </Touchable>
  );
}

const styles = StyleSheet.create({
  row: { paddingVertical: 8, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 14 },
  text: { flex: 1, minWidth: 0, gap: 2 },
});
