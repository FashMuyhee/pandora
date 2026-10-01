import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import type { ProblemFile } from '../hooks/useJobDetail';

/** Props for `ProblemRow`. */
export interface ProblemRowProps {
  problem: ProblemFile;
  separator: boolean;
}

/** A failed (red) or not-reached (grey) file: name, reason and code; tap for its path and a tip. */
export function ProblemRow({ problem, separator }: ProblemRowProps) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <View collapsable={false} style={[styles.root, separator && { borderBottomWidth: 1, borderBottomColor: theme.colors.separator }]}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpen(!open)} style={styles.head}>
        <View style={styles.text}>
          <Text variant="body" numberOfLines={1}>
            {problem.name}
          </Text>
          <Text variant="caption" tone="secondary">
            {problem.reason}
          </Text>
        </View>
        <View style={[styles.code, { backgroundColor: problem.notReached ? theme.colors.surfaceRaised : theme.colors.dangerSoft }]}>
          <Text variant="mono" color={problem.notReached ? theme.colors.textSecondary : theme.colors.danger} style={styles.codeText}>
            {problem.code}
          </Text>
        </View>
        <View style={open && styles.flip}>
          <Icon name="chevronDown" size={16} color={theme.colors.textTertiary} strokeWidth={2} />
        </View>
      </Pressable>
      {open && (
        <View style={styles.more}>
          <Text variant="mono" tone="tertiary" selectable>
            {problem.path}
          </Text>
          <Text variant="caption" tone="secondary">
            {problem.tip}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { paddingVertical: 12 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  text: { flex: 1, minWidth: 0, gap: 3 },
  code: { borderRadius: 8, paddingVertical: 3, paddingHorizontal: 8 },
  codeText: { fontSize: 11, lineHeight: 14 },
  flip: { transform: [{ rotate: '180deg' }] },
  more: { marginTop: 10, gap: 6 },
});
