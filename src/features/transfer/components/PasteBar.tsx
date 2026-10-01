import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProgressRing } from '@/components/feedback/ProgressRing';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { formatBytes, plural } from '@/lib/format';
import { bottomBarExiting, useBottomBarEntrance } from '@/lib/motion';
import { useTheme } from '@/theme';

import type { Clipboard, TransferProgress } from '../types';
import { ClipboardStack } from './ClipboardStack';

/** Props for `PasteBar`. */
export interface PasteBarProps {
  clipboard: Clipboard;
  /** Live progress while pasting; null when waiting. */
  progress: TransferProgress | null;
  /** Folder name, for "42% · into Backups". */
  destName: string;
  /** The current folder can receive the items. */
  canPaste: boolean;
  onPaste: () => void;
  /** Empties the clipboard. */
  onClear: () => void;
  /** Stops the running paste. */
  onStop: () => void;
}

/**
 * Floating clipboard bar above the dock (PasteBar artboard): what's waiting to be copied or
 * moved, with Cancel and "Paste here"; while pasting, a progress ring you can tap to stop.
 */
export function PasteBar({ clipboard, progress, destName, canPaste, onPaste, onClear, onStop }: PasteBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const entrance = useBottomBarEntrance(theme.reduceMotion);
  const n = clipboard.items.length;
  const move = clipboard.mode === 'move';
  const bytes = clipboard.items.reduce((s, i) => s + (i.entry.kind === 'file' ? i.entry.size : 0), 0);
  const title = progress ? `${move ? 'Moving' : 'Copying'} ${plural(n, 'item')}` : `${plural(n, 'item')} to ${move ? 'move' : 'copy'}`;
  const sub = progress ? `${Math.round(progress.fraction * 100)}% · into ${destName}` : bytes > 0 ? formatBytes(bytes) : canPaste ? 'Open a folder, then paste' : 'Can’t paste into this folder';

  return (
    <Animated.View
      exiting={bottomBarExiting(theme.reduceMotion)}
      accessibilityLabel="Clipboard"
      style={[
        styles.bar,
        {
          bottom: insets.bottom + theme.size.dockBottom + theme.size.dockHeight + 12,
          backgroundColor: theme.colors.sheet,
          borderColor: theme.colors.dock.border,
          boxShadow: theme.scheme === 'amoled' ? undefined : theme.isDark ? '0 16px 40px rgba(0,0,0,0.6)' : '0 10px 28px rgba(10,10,12,0.12)',
        },
        entrance,
      ]}
    >
      <ClipboardStack items={clipboard.items} />
      <View style={styles.text}>
        <Text variant="label" numberOfLines={1}>
          {title}
        </Text>
        <Text variant="mono" tone="secondary" numberOfLines={1}>
          {sub}
        </Text>
      </View>
      {progress ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Stop pasting" onPress={onStop} style={styles.ring}>
          <ProgressRing value={progress.fraction} />
        </Pressable>
      ) : (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={move ? 'Cancel move' : 'Cancel copy'}
            onPress={onClear}
            style={({ pressed }) => [styles.cancel, { backgroundColor: pressed ? theme.colors.pressed : theme.colors.surfaceRaised }]}
          >
            <Icon name="close" size={16} color={theme.colors.text} strokeWidth={2.2} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={!canPaste}
            onPress={onPaste}
            style={({ pressed }) => [styles.paste, { backgroundColor: theme.colors.primary, opacity: !canPaste ? 0.4 : pressed ? 0.85 : 1 }]}
          >
            <Text variant="label" color={theme.colors.onPrimary}>
              Paste here
            </Text>
          </Pressable>
        </>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', left: 16, right: 16, height: 68, borderRadius: 34, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 16, paddingRight: 10 },
  text: { flex: 1, minWidth: 0, gap: 2 },
  cancel: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  paste: { height: 48, paddingHorizontal: 16, borderRadius: 24, justifyContent: 'center' },
  ring: { marginRight: 6 },
});
