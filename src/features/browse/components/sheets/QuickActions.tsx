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

/** Row of 56 px round quick buttons (Share, Copy, Move, Pin) in the Actions sheet; toggles that are on use the accent. */
export function QuickActions({ actions, onRun }: QuickActionsProps) {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      {actions.map((a) => (
        <Pressable
          key={a.key}
          accessibilityRole="button"
          accessibilityLabel={a.disabled ? `${a.label}, coming soon` : a.label}
          accessibilityState={a.toggle ? { disabled: a.disabled, checked: a.active } : { disabled: a.disabled }}
          disabled={a.disabled}
          onPress={() => onRun(a)}
          style={[styles.item, { opacity: a.disabled ? 0.4 : 1 }]}
        >
          {({ pressed }) => {
            const idle = a.active ? theme.colors.accentSoft : theme.colors.surfaceRaised;
            return (
              <>
                <View style={[styles.circle, { backgroundColor: pressed ? theme.colors.pressed : idle }]}>
                  <Icon
                    name={a.icon}
                    size={22}
                    color={a.active ? theme.colors.accent : theme.colors.text}
                    fill={a.active ? theme.colors.accent : undefined}
                  />
                </View>
                <Text variant="caption" tone="secondary" color={a.active ? theme.colors.accentInk : undefined}>
                  {a.label}
                </Text>
              </>
            );
          }}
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
