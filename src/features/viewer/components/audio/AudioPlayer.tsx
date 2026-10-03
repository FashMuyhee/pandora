import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Toast } from '@/components/feedback/Toast';
import { BackButton } from '@/components/ui/BackButton';
import { Text } from '@/components/ui/Text';
import { FavouriteButton } from '@/features/favourites/components/FavouriteButton';
import { isVaultCopy } from '@/features/vault/utils/vaultPaths';
import { goBack } from '@/lib/navigation';
import { useTheme } from '@/theme';

import { useAudioScreen } from '../../hooks/useAudioScreen';
import { useViewerFileActions } from '../../hooks/useViewerFileActions';
import { formatLine, trackByline, trackTitle } from '../../utils/audioLabels';
import { formatClock, formatRemaining } from '../../utils/mediaTime';
import { RoundToggle } from '../RoundToggle';
import { AudioArt } from './AudioArt';
import { AudioTransport } from './AudioTransport';
import { UpNextRow } from './UpNextRow';
import { WaveSeek } from './WaveSeek';

/**
 * Audio player (AudioPlayer artboard): cover, title, waveform seek bar, transport and "Up next"
 * from the same folder. Keeps playing in the background with lock-screen controls.
 */
export function AudioPlayer({ path }: { path: string }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const a = useAudioScreen(path);
  const f = useViewerFileActions(a.currentPath);
  const name = a.track?.name ?? '';

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.ground, paddingTop: insets.top }]}>
      <View style={styles.top}>
        <BackButton accessibilityLabel="Collapse player" onPress={goBack} />
        <View style={styles.from}>
          <Text variant="micro" tone="tertiary">
            Playing from folder
          </Text>
          <Text variant="callout" numberOfLines={1}>
            {a.folderLabel}
          </Text>
        </View>
        <RoundToggle icon="share" accessibilityLabel="Share" onPress={f.share} />
        <RoundToggle icon="openWith" accessibilityLabel="Open with" onPress={a.openWith} />
        {f.trash && <RoundToggle icon="trash" accessibilityLabel="Move to Trash" onPress={f.trash} destructive />}
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}>
        <View style={styles.art}>
          <AudioArt artPath={a.info?.artPath || undefined} size={Math.min(width - 64, 340)} playing={a.playing} />
        </View>
        <View style={styles.titleRow}>
          <View style={styles.titles}>
            <Text variant="title" numberOfLines={2}>
              {trackTitle(a.info, name)}
            </Text>
            <Text variant="subhead" tone="secondary" numberOfLines={1}>
              {trackByline(a.info)}
            </Text>
            <Text variant="mono" tone="tertiary">
              {formatLine(a.info, name)}
            </Text>
          </View>
          {!isVaultCopy(path) && <FavouriteButton favourite={a.favourite} onToggle={a.toggleFavourite} />}
        </View>

        <View>
          <WaveSeek seed={name} current={a.current} duration={a.duration} onSeek={a.seekTo} />
          <View style={styles.times}>
            <Text variant="mono" tone="secondary">
              {formatClock(a.current)}
            </Text>
            <Text variant="mono" tone="secondary">
              {formatRemaining(a.current, a.duration)}
            </Text>
          </View>
        </View>

        <AudioTransport
          playing={a.playing}
          shuffle={a.shuffle}
          repeat={a.repeat}
          onTogglePlay={a.togglePlay}
          onPrev={a.prev}
          onNext={a.next}
          onToggleShuffle={a.toggleShuffle}
          onToggleRepeat={a.toggleRepeat}
        />

        {a.upNext.length > 0 && (
          <View accessibilityLabel="Up next">
            <View style={styles.nextHead}>
              <Text variant="headline">Up next</Text>
              <Text variant="mono" tone="tertiary">
                {`${a.index + 1} of ${a.tracks.length}`}
              </Text>
            </View>
            {a.upNext.map((i) => (
              <UpNextRow key={a.tracks[i]!.name} folder={a.folder} entry={a.tracks[i]!} index={i} onPlay={a.play} />
            ))}
          </View>
        )}
      </ScrollView>
      <Toast message={f.toast} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  top: { height: 56, flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 8, paddingRight: 12 },
  from: { flex: 1, alignItems: 'center' },
  content: { paddingHorizontal: 24, gap: 24, paddingTop: 12 },
  art: { alignItems: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  titles: { flex: 1, minWidth: 0, gap: 4 },
  times: { flexDirection: 'row', justifyContent: 'space-between' },
  nextHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 },
});
