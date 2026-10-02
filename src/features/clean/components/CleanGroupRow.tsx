import { Pressable, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/ui/Icon';
import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { formatBytes } from '@/lib/format';
import { useTheme } from '@/theme';

/** Props for `CleanGroupRow`. */
export interface CleanGroupRowProps {
  title: string;
  subtitle: string;
  icon: IconName;
  bytes: number;
  included: boolean;
  /** Includes or excludes the group. */
  onToggle: () => void;
  /** Opens the files to review. */
  onReview: () => void;
  last?: boolean;
}

/** A Clean group: tap to include or exclude (struck through when out), chevron to review. */
export function CleanGroupRow({ title, subtitle, icon, bytes, included, onToggle, onReview, last }: CleanGroupRowProps) {
  const theme = useTheme();
  const size = formatBytes(bytes);
  return (
    <View style={[styles.row, { borderBottomWidth: last ? 0 : 1, borderBottomColor: theme.colors.separator }]}>
      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: included }}
        accessibilityLabel={`${included ? 'Included' : 'Excluded'}: ${title}, ${size}`}
        onPress={onToggle}
        style={[styles.main, { opacity: included ? 1 : 0.42 }]}
      >
        <IconWell icon={icon} size={40} radius={12} background={theme.colors.surfaceRaised} color={theme.colors.text} iconSize={20} />
        <View style={styles.text}>
          <Text variant="body" style={{ fontFamily: theme.type.label.fontFamily }}>
            {title}
          </Text>
          <Text variant="caption" tone="tertiary" numberOfLines={1}>
            {subtitle}
          </Text>
        </View>
        <Text variant="mono" tone="secondary" style={[styles.size, !included && styles.struck]}>
          {size}
        </Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`Review ${title.toLowerCase()}`} onPress={onReview} style={styles.review}>
        <Icon name="chevronRight" size={16} color={theme.colors.textTertiary} strokeWidth={2} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', height: 68 },
  main: { flex: 1, minWidth: 0, height: 68, flexDirection: 'row', alignItems: 'center', gap: 14, paddingLeft: 16 },
  text: { flex: 1, gap: 2 },
  size: { fontSize: 13 },
  struck: { textDecorationLine: 'line-through' },
  review: { width: 44, height: 68, alignItems: 'center', justifyContent: 'center' },
});
