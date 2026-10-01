import * as Haptics from 'expo-haptics';
import { useRef, useState, type RefObject } from 'react';
import { StyleSheet, View } from 'react-native';

import { Sheet, type SheetHandle } from '@/components/sheet/Sheet';
import { SheetFooterButtons } from '@/components/sheet/SheetFooterButtons';
import { IconWell } from '@/components/ui/IconWell';
import { PhaseButton, type Phase } from '@/components/ui/PhaseButton';
import { Text } from '@/components/ui/Text';
import { formatBytes } from '@/lib/format';
import { useTheme } from '@/theme';

import type { TrashItem } from '../types';
import { trashMix } from '../utils/trashFormat';

/** Props for `EmptyTrashSheet`. */
export interface EmptyTrashSheetProps {
  ref: RefObject<SheetHandle | null>;
  items: TrashItem[];
  /** Empties every volume's trash; resolves to how many items were removed. */
  onEmpty: () => Promise<number>;
  /** Called after emptying, once the sheet starts closing. */
  onEmptied: (removed: number, bytes: number) => void;
}

/** Confirmation before emptying the trash (TrashEmptyConfirm artboard). */
export function EmptyTrashSheet({ ref, items, onEmpty, onEmptied }: EmptyTrashSheetProps) {
  const theme = useTheme();
  const [phase, setPhase] = useState<Phase>('idle');
  const doneTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bytes = items.reduce((s, i) => s + i.size, 0);

  const confirm = async () => {
    setPhase('working');
    const removed = await onEmpty();
    setPhase('done');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    doneTimer.current = setTimeout(() => {
      ref.current?.dismiss();
      onEmptied(removed, bytes);
    }, 600);
  };

  return (
    <Sheet
      ref={ref}
      onWillPresent={() => {
        if (doneTimer.current) clearTimeout(doneTimer.current);
        setPhase('idle');
      }}
    >
      <View accessibilityRole="alert" style={styles.body}>
        <View style={styles.header}>
          <IconWell icon="trash" size={48} radius={16} iconSize={22} background={theme.colors.dangerSoft} color={theme.colors.danger} />
          <View style={styles.titles}>
            <Text variant="title" accessibilityRole="header" style={styles.title}>
              Empty trash?
            </Text>
            <Text variant="bodyRegular" tone="secondary" style={styles.lead}>
              {items.length} items in Trash will be deleted permanently. This cannot be undone.
            </Text>
          </View>
        </View>
        <View style={styles.stats}>
          <Stat value={String(items.length)} label="items deleted forever" />
          <Stat value={formatBytes(bytes)} label="of space freed" />
        </View>
        <Text variant="caption" tone="tertiary" style={styles.mix}>
          {trashMix(items)}
        </Text>
        <SheetFooterButtons onCancel={() => ref.current?.dismiss()}>
          <PhaseButton phase={phase} labels={['Empty trash', 'Emptying…', 'Emptied']} destructive onPress={confirm} />
        </SheetFooterButtons>
      </View>
    </Sheet>
  );
}

/** One figure tile in the sheet. */
function Stat({ value, label }: { value: string; label: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.stat, { backgroundColor: theme.colors.surface }]}>
      <Text variant="mono" style={styles.statValue}>
        {value}
      </Text>
      <Text variant="caption" tone="tertiary">
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { gap: 16, paddingTop: 4 },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  titles: { flex: 1, gap: 4 },
  title: { fontSize: 22, letterSpacing: -0.5 },
  lead: { fontSize: 14, lineHeight: 20 },
  stats: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 18, gap: 2 },
  statValue: { fontSize: 22, lineHeight: 28, letterSpacing: -0.4 },
  mix: { textAlign: 'center' },
});
