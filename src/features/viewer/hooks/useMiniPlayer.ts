import { useAudioPlayerStatus } from 'expo-audio';
import { useSyncExternalStore } from 'react';

import { openViewer } from '@/lib/navigation';

import { audioPlayer, audioSession, next, stopAudio, subscribeAudio } from '../services/audioSession';
import { trackByline, trackTitle } from '../utils/audioLabels';

/**
 * The mini player above the dock: what's playing, play / pause, next, close, and tapping it to
 * reopen the full player (which carries on rather than restarting).
 *
 * @returns `active` (something is loaded), `title`, `byline`, `artPath`, `playing`, `progress`
 *   (0–1), `togglePlay`, `next`, `close` and `open`.
 */
export function useMiniPlayer() {
  const session = useSyncExternalStore(subscribeAudio, audioSession);
  const player = audioPlayer();
  const status = useAudioPlayerStatus(player);
  const track = session.tracks[session.index];
  return {
    active: !!session.currentPath && !!track,
    title: track ? trackTitle(session.info, track.name) : '',
    byline: trackByline(session.info),
    artPath: session.info?.artPath ?? '',
    playing: status.playing,
    progress: status.duration > 0 ? status.currentTime / status.duration : 0,
    togglePlay: () => (status.playing ? player.pause() : player.play()),
    next,
    close: stopAudio,
    open: () => openViewer(session.currentPath),
  };
}
