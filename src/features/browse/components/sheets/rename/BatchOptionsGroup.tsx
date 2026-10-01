import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Group } from '@/components/ui/Group';
import { Icon } from '@/components/ui/Icon';
import { SwitchRow } from '@/components/ui/SwitchRow';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import type { BatchOptions } from '../../../utils/batchPattern';

/** Props for `BatchOptionsGroup`. */
export interface BatchOptionsGroupProps {
  options: BatchOptions;
  /** Changes the start number by ±1. */
  onStep: (delta: number) => void;
  onToggleFind: () => void;
  onFind: (text: string) => void;
  onReplace: (text: string) => void;
}

/** "Start at" stepper plus the Find & replace switch and its two fields. */
export function BatchOptionsGroup({ options, onStep, onToggleFind, onFind, onReplace }: BatchOptionsGroupProps) {
  const theme = useTheme();
  const input = [theme.type.mono, styles.input, { color: theme.colors.text, backgroundColor: theme.colors.control, borderColor: theme.colors.border }];
  return (
    <Group bordered={false}>
      <View style={[styles.startRow, { borderBottomColor: theme.colors.separator }]}>
        <Text variant="body" style={styles.flex}>
          Start at
        </Text>
        <StepButton icon="minus" label="Decrease start number" onPress={() => onStep(-1)} disabled={options.start === 0} />
        <Text variant="mono" accessibilityLiveRegion="polite" style={styles.count}>
          {String(options.start).padStart(3, '0')}
        </Text>
        <StepButton icon="plus" label="Increase start number" onPress={() => onStep(1)} />
      </View>
      <SwitchRow title="Find & replace" subtitle="Change text inside the new names" value={options.findEnabled} onChange={onToggleFind} last={!options.findEnabled} />
      {options.findEnabled && (
        <View style={styles.findRow}>
          <TextInput accessibilityLabel="Find" placeholder="Find" placeholderTextColor={theme.colors.textTertiary} value={options.find} onChangeText={onFind} autoCapitalize="none" autoCorrect={false} style={input} />
          <TextInput accessibilityLabel="Replace with" placeholder="Replace with" placeholderTextColor={theme.colors.textTertiary} value={options.replace} onChangeText={onReplace} autoCapitalize="none" autoCorrect={false} style={input} />
        </View>
      )}
    </Group>
  );
}

/** 36 px round ± button. */
function StepButton({ icon, label, onPress, disabled }: { icon: 'plus' | 'minus'; label: string; onPress: () => void; disabled?: boolean }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.step, { backgroundColor: pressed ? theme.colors.pressed : theme.colors.surfaceRaised, opacity: disabled ? 0.4 : 1 }]}
    >
      <Icon name={icon} size={16} color={icon === 'plus' ? theme.colors.text : theme.colors.textSecondary} strokeWidth={2} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  startRow: { minHeight: 52, paddingLeft: 16, paddingRight: 8, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1 },
  count: { fontSize: 15, minWidth: 32, textAlign: 'center' },
  step: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  findRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 12, paddingBottom: 12 },
  input: { flex: 1, minWidth: 0, height: 44, borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, fontSize: 14 },
});
