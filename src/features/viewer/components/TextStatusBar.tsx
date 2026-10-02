import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `TextStatusBar`. */
export interface TextStatusBarProps {
  editing: boolean;
  /** 1-based current line. */
  line: number;
  /** Shown instead of the line when saving failed. */
  error?: string;
  /** False for files that can't be edited (too large, unreadable). */
  canEdit: boolean;
  onToggleEdit: () => void;
}

/** Floating status pill ("Read-only · Ln 11") and the Edit / Save button at the bottom of the text viewer. */
export function TextStatusBar({ editing, line, error, canEdit, onToggleEdit }: TextStatusBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const glass = { backgroundColor: theme.colors.sheet, borderColor: theme.colors.dock.border };
  return (
    <View pointerEvents="box-none" style={[styles.row, { bottom: insets.bottom + 24 }]}>
      <View accessibilityLiveRegion="polite" style={[styles.pill, glass]}>
        <Icon name={editing ? 'rename' : 'lock'} size={16} color={editing ? theme.colors.accent : theme.colors.textSecondary} />
        <Text variant="mono" color={error ? theme.colors.danger : theme.colors.textSecondary}>
          {error ?? `${editing ? 'Editing' : 'Read-only'} · Ln ${line}`}
        </Text>
      </View>
      {canEdit && (
        <Pressable
          accessibilityRole="button"
          onPress={onToggleEdit}
          style={({ pressed }) => [styles.button, { backgroundColor: theme.colors.primary, opacity: pressed ? 0.85 : 1 }]}
        >
          <Icon name={editing ? 'check' : 'rename'} size={18} color={theme.colors.onPrimary} />
          <Text variant="label" color={theme.colors.onPrimary} style={styles.label}>
            {editing ? 'Save' : 'Edit'}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { position: 'absolute', left: 20, right: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pill: { height: 56, paddingHorizontal: 18, borderRadius: 28, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  button: { height: 56, paddingHorizontal: 24, borderRadius: 28, flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { fontSize: 15 },
});
