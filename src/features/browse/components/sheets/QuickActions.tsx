import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import type { FileActionButton } from '../../utils/fileActions';

/** Props for `QuickActions`. */
export interface QuickActionsProps {
  actions: FileActionButton[];
  /** Called with the tapped button (the sheet runs it after closing). */
  onRun: (action: FileActionButton) => void;
}

/** Row of 56 px round quick buttons (Share, Copy, Move, Pin) in the Actions sheet. */
export function QuickActions({ actions, onRun }: QuickActionsProps) {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      {actions.map((a) => (
        <Pressable
          key={a.key}
          accessibilityRole="button"
          accessibilityLabel={a.disabled ? `${a.label}, coming soon` : a.label}
          accessibilityState={{ disabled: a.disabled }}
          disabled={a.disabled}
          onPress={() => onRun(a)}
          style={[styles.item, { opacity: a.disabled ? 0.4 : 1 }]}
        >
          {({ pressed }) => (
            <>
              <View style={[styles.circle, { backgroundColor: pressed ? theme.colors.pressed : theme.colors.surfaceRaised }]}>
                <Icon name={a.icon} size={22} color={theme.colors.text} />
              </View>
              <Text variant="caption" tone="secondary">
                {a.label}
              </Text>
            </>
          )}
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  item: { flex: 1, alignItems: 'center', gap: 8 },
  circle: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
});
