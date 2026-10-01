import { Pressable, StyleSheet, View } from 'react-native';

import type { IconName } from '@/components/ui/Icon';
import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `DeleteModeOption`. */
export interface DeleteModeOptionProps {
  title: string;
  subtitle: string;
  icon: IconName;
  selected: boolean;
  onPress: () => void;
  /** Red styling (Delete permanently). */
  danger?: boolean;
  /** Shows a "Default" tag next to the title. */
  isDefault?: boolean;
}

/** Radio card in the Delete sheet ("Move to Trash" / "Delete permanently"). */
export function DeleteModeOption({ title, subtitle, icon, selected, onPress, danger, isDefault }: DeleteModeOptionProps) {
  const theme = useTheme();
  const tone = danger ? theme.colors.danger : theme.colors.accent;
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`${title}, ${subtitle}`}
      onPress={onPress}
      style={[
        styles.card,
        {
          backgroundColor: selected ? (danger ? theme.colors.dangerSoft : theme.colors.accentSoft) : theme.colors.surface,
          borderColor: selected ? tone : theme.colors.border,
        },
      ]}
    >
      <IconWell
        icon={icon}
        size={40}
        radius={20}
        iconSize={20}
        background={danger ? theme.colors.dangerSoft : theme.colors.surfaceRaised}
        color={danger ? theme.colors.danger : theme.colors.text}
      />
      <View style={styles.text}>
        <View style={styles.titleRow}>
          <Text variant="label" color={danger ? theme.colors.danger : undefined} style={styles.title}>
            {title}
          </Text>
          {isDefault && (
            <View style={[styles.tag, { borderColor: theme.colors.border }]}>
              <Text variant="micro" tone="secondary">
                Default
              </Text>
            </View>
          )}
        </View>
        <Text variant="caption" tone="tertiary">
          {subtitle}
        </Text>
      </View>
      <View style={[styles.ring, { borderColor: selected ? tone : theme.colors.textTertiary }]}>
        {selected && <View style={[styles.dot, { backgroundColor: tone }]} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { minHeight: 68, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1.5, flexDirection: 'row', alignItems: 'center', gap: 14 },
  text: { flex: 1, gap: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 15 },
  tag: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 1 },
  ring: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
