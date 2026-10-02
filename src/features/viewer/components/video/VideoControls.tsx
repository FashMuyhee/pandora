import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';

import { VIEWER_COLORS } from '../../constants';
import { MediaButton } from '../media/MediaButton';

/** Props for `VideoControls`. */
export interface VideoControlsProps {
  playing: boolean;
  onTogglePlay: () => void;
  onSkip: (seconds: number) => void;
}

/** "10" drawn inside the circular skip arrows. */
function Ten() {
  return (
    <Text variant="micro" color={VIEWER_COLORS.text} style={styles.ten}>
      10
    </Text>
  );
}

/** Centre controls of the video player: back 10 s, play / pause, forward 10 s. */
export function VideoControls({ playing, onTogglePlay, onSkip }: VideoControlsProps) {
  const c = VIEWER_COLORS;
  return (
    <View style={styles.row}>
      <MediaButton icon="back10" accessibilityLabel="Back 10 seconds" onPress={() => onSkip(-10)} color={c.text} size={34} diameter={64} overlay={<Ten />} />
      <MediaButton
        icon={playing ? 'pause' : 'play'}
        accessibilityLabel={playing ? 'Pause' : 'Play'}
        onPress={onTogglePlay}
        color={c.onPrimary}
        background={c.primary}
        filled
        size={30}
        diameter={76}
      />
      <MediaButton icon="forward10" accessibilityLabel="Forward 10 seconds" onPress={() => onSkip(10)} color={c.text} size={34} diameter={64} overlay={<Ten />} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 36 },
  ten: { position: 'absolute', fontSize: 10 },
});
