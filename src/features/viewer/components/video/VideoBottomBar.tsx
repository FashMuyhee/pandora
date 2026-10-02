import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { VIEWER_COLORS } from '../../constants';
import { formatClock, formatRemaining } from '../../utils/mediaTime';
import { MediaButton } from '../media/MediaButton';
import { Scrubber } from '../media/Scrubber';

/** Props for `VideoBottomBar`. */
export interface VideoBottomBarProps {
  current: number;
  duration: number;
  buffered: number;
  onSeek: (fraction: number) => void;
  speed: number;
  onCycleSpeed: () => void;
  hasSubtitles: boolean;
  subtitlesOn: boolean;
  onToggleSubtitles: () => void;
  onPip: () => void;
  onLock: () => void;
  fill: boolean;
  onToggleFit: () => void;
  /** Landscape fullscreen is on. */
  landscape: boolean;
  onToggleLandscape: () => void;
}

/** Bottom of the video player: times, seek bar and the tool row (Speed, Subtitles, PiP, Rotate, Lock, Fit). */
export function VideoBottomBar(p: VideoBottomBarProps) {
  const c = VIEWER_COLORS;
  const accent = useTheme().colors.accent;
  const progress = p.duration > 0 ? p.current / p.duration : 0;
  return (
    <View style={styles.box}>
      <View style={styles.times}>
        <Text variant="mono" color={c.text}>
          {formatClock(p.current)}
          <Text variant="mono" color={c.textSecondary}>{` / ${formatClock(p.duration)}`}</Text>
        </Text>
        <Text variant="mono" color={c.textSecondary}>
          {formatRemaining(p.current, p.duration)}
        </Text>
      </View>
      <Scrubber
        progress={progress}
        buffered={p.buffered}
        onSeek={p.onSeek}
        fill={c.text}
        track={c.surfaceRaised}
        bufferColor={c.textTertiary}
        accessibilityLabel="Seek"
        accessibilityValue={`${formatClock(p.current)} of ${formatClock(p.duration)}`}
      />
      <View style={[styles.tools, { backgroundColor: c.dock.background, borderColor: c.dock.border }]}>
        <MediaButton text={`${p.speed}×`} accessibilityLabel={`Speed ${p.speed}×`} caption="Speed" onPress={p.onCycleSpeed} color={c.text} diameter={32} size={18} />
        {p.hasSubtitles && (
          <MediaButton
            icon="subtitles"
            accessibilityLabel="Subtitles"
            caption={p.subtitlesOn ? 'On' : 'Off'}
            selected={p.subtitlesOn}
            onPress={p.onToggleSubtitles}
            color={p.subtitlesOn ? accent : c.text}
            diameter={32}
            size={18}
          />
        )}
        <MediaButton icon="pip" accessibilityLabel="Picture in picture" caption="PiP" onPress={p.onPip} color={c.text} diameter={32} size={18} />
        <MediaButton
          icon="rotate"
          accessibilityLabel={p.landscape ? 'Back to portrait' : 'Landscape'}
          caption={p.landscape ? 'Portrait' : 'Rotate'}
          selected={p.landscape}
          onPress={p.onToggleLandscape}
          color={p.landscape ? accent : c.text}
          diameter={32}
          size={18}
        />
        <MediaButton icon="lock" accessibilityLabel="Lock controls" caption="Lock" onPress={p.onLock} color={c.text} diameter={32} size={18} />
        <MediaButton
          icon={p.fill ? 'fitScreen' : 'fillScreen'}
          accessibilityLabel={p.fill ? 'Fit whole frame' : 'Fill screen'}
          caption={p.fill ? 'Fill' : 'Fit'}
          onPress={p.onToggleFit}
          color={c.text}
          diameter={32}
          size={18}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { paddingHorizontal: 20, gap: 4 },
  times: { flexDirection: 'row', justifyContent: 'space-between' },
  tools: { marginTop: 12, height: 64, borderRadius: 32, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' },
});
