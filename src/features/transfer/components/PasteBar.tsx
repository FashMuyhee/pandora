import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FEEDBACK_MAX_FONT_SCALE } from '@/components/feedback/fontScale';
import { ProgressRing } from '@/components/feedback/ProgressRing';
import { BottomBar } from '@/components/layout/BottomBar';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { formatBytes, plural } from '@/lib/format';
import { useTheme } from '@/theme';

import type { Clipboard, TransferProgress } from '../types';
import { ClipboardStack } from './ClipboardStack';

/** "42%", or why the paste isn't moving ("Waiting", "Paused"). */
const progressLabel = (p: TransferProgress) =>
  p.state === 'queued' ? 'Waiting in queue' : p.state === 'paused' ? 'Paused' : `${Math.round(p.fraction * 100)}%`;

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
  /** Stops the running paste (what's already copied stays). */
  onStop: () => void;
  /** Pauses the paste, or resumes it when paused. */
  onTogglePause: () => void;
}

/**
 * Floating clipboard bar above the dock (PasteBar artboard): what's waiting to be copied or
 * moved, with Cancel and "Paste here"; while pasting, a progress ring that pauses / resumes and a
 * Stop button.
 */
export function PasteBar({ clipboard, progress, destName, canPaste, onPaste, onClear, onStop, onTogglePause }: PasteBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const n = clipboard.items.length;
  const move = clipboard.mode === 'move';
  const bytes = clipboard.items.reduce((s, i) => s + (i.entry.kind === 'file' ? i.entry.size : 0), 0);
  const title = progress ? `${move ? 'Moving' : 'Copying'} ${plural(n, 'item')}` : `${plural(n, 'item')} to ${move ? 'move' : 'copy'}`;
  const sub = progress ? `${progressLabel(progress)} · into ${destName}` : bytes > 0 ? formatBytes(bytes) : canPaste ? 'Open a folder, then paste' : 'Can’t paste into this folder';

  return (
    <BottomBar bottom={insets.bottom + theme.size.dockBottom + theme.size.dockHeight + 12} accessibilityLabel="Clipboard" style={styles.bar}>
      <ClipboardStack items={clipboard.items} />
      <View style={styles.text}>
        <Text variant="label" numberOfLines={1} maxFontSizeMultiplier={FEEDBACK_MAX_FONT_SCALE}>
          {title}
        </Text>
        <Text variant="mono" tone="secondary" numberOfLines={1} maxFontSizeMultiplier={FEEDBACK_MAX_FONT_SCALE}>
          {sub}
        </Text>
      </View>
      {progress ? (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={progress.state === 'paused' ? 'Resume pasting' : 'Pause pasting'}
            hitSlop={2}
            onPress={onTogglePause}
          >
            <ProgressRing value={progress.fraction} size={44}>
              <Icon name={progress.state === 'paused' ? 'play' : 'pause'} size={16} color={theme.colors.text} strokeWidth={2.2} />
            </ProgressRing>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Stop pasting"
            onPress={onStop}
            style={({ pressed }) => [styles.cancel, { backgroundColor: pressed ? theme.colors.pressed : theme.colors.surfaceRaised }]}
          >
            <Icon name="stop" size={16} color={theme.colors.text} strokeWidth={2.2} />
          </Pressable>
        </>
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
            <Text variant="label" color={theme.colors.onPrimary} numberOfLines={1} maxFontSizeMultiplier={FEEDBACK_MAX_FONT_SCALE}>
              Paste here
            </Text>
          </Pressable>
        </>
      )}
    </BottomBar>
  );
}

const styles = StyleSheet.create({
  bar: { height: 68, borderRadius: 34, gap: 10, paddingLeft: 16, paddingRight: 10 },
  text: { flex: 1, minWidth: 0, gap: 2 },
  cancel: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  paste: { height: 48, paddingHorizontal: 16, borderRadius: 24, justifyContent: 'center' },
});
