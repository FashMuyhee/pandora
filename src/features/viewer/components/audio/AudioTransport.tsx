import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';

import { MediaButton } from '../media/MediaButton';

/** Props for `AudioTransport`. */
export interface AudioTransportProps {
  playing: boolean;
  shuffle: boolean;
  repeat: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
}

/** Shuffle, previous, play / pause, next and repeat-folder buttons. */
export function AudioTransport(p: AudioTransportProps) {
  const theme = useTheme();
  const c = theme.colors;
  return (
    <View style={styles.row}>
      <MediaButton icon="shuffle" accessibilityLabel="Shuffle" selected={p.shuffle} onPress={p.onToggleShuffle} color={p.shuffle ? c.accent : c.textSecondary} size={20} />
      <MediaButton icon="skipPrev" accessibilityLabel="Previous track" onPress={p.onPrev} color={c.text} filled size={26} diameter={56} />
      <MediaButton
        icon={p.playing ? 'pause' : 'play'}
        accessibilityLabel={p.playing ? 'Pause' : 'Play'}
        onPress={p.onTogglePlay}
        color={c.onPrimary}
        background={c.primary}
        filled
        size={30}
        diameter={76}
      />
      <MediaButton icon="skipNext" accessibilityLabel="Next track" onPress={p.onNext} color={c.text} filled size={26} diameter={56} />
      <MediaButton icon="repeat" accessibilityLabel="Repeat folder" selected={p.repeat} onPress={p.onToggleRepeat} color={p.repeat ? c.accent : c.textSecondary} size={20} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
