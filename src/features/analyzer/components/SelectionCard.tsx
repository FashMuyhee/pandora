import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { dirname } from '@/lib/files';
import { formatBytes, plural } from '@/lib/format';
import { openFolder } from '@/lib/navigation';
import { useTheme } from '@/theme';

import type { UsageBlock } from '../types';
import { typeColor } from '../utils/colors';

/** Props for `SelectionCard`. */
export interface SelectionCardProps {
  block: UsageBlock;
  /** Level total, for the percentage. */
  total: number;
  levelName: string;
  /** Opens a folder in the analyzer. */
  onOpen: (block: UsageBlock) => void;
}

/** The selected block: size and share, with Open (folders) or Show in Files (files). */
export function SelectionCard({ block, total, levelName, onOpen }: SelectionCardProps) {
  const theme = useTheme();
  const share = total > 0 ? Math.round((block.bytes / total) * 100) : 0;
  const what = block.grouped > 0 ? ` · ${plural(block.grouped, 'item')}` : '';
  return (
    <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
      <View style={[styles.dot, { backgroundColor: typeColor(block.type, theme.colors.category) }]} />
      <View style={styles.text}>
        <Text variant="body" numberOfLines={1} style={{ fontFamily: theme.type.label.fontFamily }}>
          {block.name}
        </Text>
        <Text variant="mono" tone="secondary" numberOfLines={1}>
          {formatBytes(block.bytes)} · {share}% of {levelName}
          {what}
        </Text>
      </View>
      {block.canOpen ? (
        <View style={styles.cta}>
          <Button label="Open" height={40} onPress={() => onOpen(block)} />
        </View>
      ) : block.path ? (
        <View style={styles.cta}>
          <Button label="Show in Files" height={40} variant="secondary" onPress={() => openFolder(block.isDirectory ? block.path : dirname(block.path))} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingLeft: 16, paddingRight: 12, borderRadius: 20, borderWidth: 1 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  text: { flex: 1, minWidth: 0, gap: 2 },
  cta: { minWidth: 84 },
});
