import { StatusBar } from 'expo-status-bar';
import { VideoView } from 'expo-video';
import { useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Toast } from '@/components/feedback/Toast';
import { BackButton } from '@/components/ui/BackButton';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';

import { VIEWER_COLORS } from '../../constants';
import { useViewerFileActions } from '../../hooks/useViewerFileActions';
import { useVideoScreen } from '../../hooks/useVideoScreen';
import { RoundToggle } from '../RoundToggle';
import { ViewerChrome } from '../ViewerChrome';
import { VideoBottomBar } from './VideoBottomBar';
import { VideoControls } from './VideoControls';

/**
 * Video player (VideoPlayer artboard): full-screen video with tap-to-show controls that hide
 * while playing, ±10 s, seek, speed, subtitles, picture-in-picture, lock and fit / fill.
 */
export function VideoPlayer({ path }: { path: string }) {
  const insets = useSafeAreaInsets();
  const view = useRef<VideoView>(null);
  const v = useVideoScreen(path);
  const f = useViewerFileActions(path);
  const c = VIEWER_COLORS;
  const shown = v.controls && !v.locked;

  return (
    <View style={[styles.screen, { backgroundColor: c.ground }]}>
      <StatusBar style="light" hidden={!shown} />
      <VideoView
        ref={view}
        player={v.player}
        nativeControls={false}
        contentFit={v.fill ? 'cover' : 'contain'}
        allowsPictureInPicture
        // Only a playing video follows the app into PiP; a paused or finished one stays put.
        startsPictureInPictureAutomatically={v.playing}
        style={StyleSheet.absoluteFill}
      />
      <Pressable
        accessibilityLabel={shown ? 'Hide controls' : 'Show controls'}
        onPress={v.locked ? v.poke : v.toggleControls}
        style={StyleSheet.absoluteFill}
      />

      <ViewerChrome visible={shown} offset={-16} style={{ top: insets.top + 8 }}>
        <View style={styles.top}>
          <BackButton color={c.text} />
          <View style={styles.title}>
            <Text variant="headline" numberOfLines={1} color={c.text} style={styles.name}>
              {v.name}
            </Text>
            {!!v.subtitle && (
              <Text variant="mono" color={c.textSecondary}>
                {v.subtitle}
              </Text>
            )}
          </View>
          <RoundToggle icon="share" accessibilityLabel="Share" onPress={f.share} />
          <RoundToggle icon="openWith" accessibilityLabel="Open with" onPress={v.openWith} />
          {f.trash && <RoundToggle icon="trash" accessibilityLabel="Move to Trash" onPress={f.trash} destructive />}
        </View>
      </ViewerChrome>

      <ViewerChrome visible={shown} offset={0} style={styles.center}>
        <VideoControls playing={v.playing} onTogglePlay={v.togglePlay} onSkip={v.skip} />
      </ViewerChrome>

      <ViewerChrome visible={shown} offset={24} style={{ bottom: insets.bottom + 24 }}>
        <VideoBottomBar
          current={v.current}
          duration={v.duration}
          buffered={v.buffered}
          onSeek={v.seekTo}
          speed={v.speed}
          onCycleSpeed={v.cycleSpeed}
          hasSubtitles={v.hasSubtitles}
          subtitlesOn={v.subtitlesOn}
          onToggleSubtitles={v.toggleSubtitles}
          onPip={() => view.current?.startPictureInPicture()}
          onLock={v.toggleLock}
          fill={v.fill}
          onToggleFit={v.toggleFit}
          landscape={v.landscape}
          onToggleLandscape={v.toggleLandscape}
        />
      </ViewerChrome>

      <ViewerChrome visible={v.locked && v.controls} offset={12} style={{ bottom: insets.bottom + 48, alignItems: 'center' }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Unlock controls"
          onPress={v.toggleLock}
          style={[styles.locked, { backgroundColor: c.dock.background, borderColor: c.dock.border }]}
        >
          <Icon name="unlock" size={18} color={c.text} />
          <Text variant="callout" color={c.text}>
            Controls locked · tap to unlock
          </Text>
        </Pressable>
      </ViewerChrome>
      <Toast message={f.toast} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 8, paddingRight: 12 },
  title: { flex: 1, minWidth: 0 },
  name: { fontSize: 15 },
  center: { top: '50%', marginTop: -38 },
  locked: { height: 48, paddingHorizontal: 18, borderRadius: 24, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
});
