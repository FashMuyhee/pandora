import { useEvent } from 'expo';
import { useVideoPlayer } from 'expo-video';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { basename } from '@/lib/files';
import { formatBytes } from '@/lib/format';

import { openWithOtherApp } from '../services/openFile';
import { fileSize } from '../services/fileInfo';
import { setLandscape } from '../services/screenOrientation';
import { seekVideo, setVideoRate, setVideoSubtitles } from '../services/videoControls';
import { fileUri } from '@/lib/fileUri';

/** Playback speeds the Speed button cycles through (VideoPlayer artboard). */
export const VIDEO_SPEEDS = [1, 1.25, 1.5, 2, 0.5, 0.75];

/** How long controls stay up while playing, in ms. */
const HIDE_AFTER_MS = 3000;

/**
 * State for the video player (VideoPlayer artboard): playback, controls visibility, lock, speed,
 * subtitles and fit.
 *
 * @param path - Absolute path of the video.
 * @returns The `player` for `<VideoView>`, labels (`name`, `subtitle`), playback state
 *   (`playing`, `current`, `duration`, `buffered`, `ended`), actions (`togglePlay`, `skip(s)`,
 *   `seekTo(fraction)`, `cycleSpeed`, `toggleSubtitles`, `toggleFit`, `openWith`) and chrome state
 *   (`controls`, `toggleControls`, `poke`, `locked`, `toggleLock`, `speed`, `hasSubtitles`,
 *   `subtitlesOn`, `fill`).
 */
export function useVideoScreen(path: string) {
  const player = useVideoPlayer({ uri: fileUri(path) }, (p) => {
    p.timeUpdateEventInterval = 0.25;
    p.keepScreenOnWhilePlaying = true;
    p.play();
  });

  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });
  const time = useEvent(player, 'timeUpdate', { currentTime: 0, bufferedPosition: 0, currentLiveTimestamp: null, currentOffsetFromLive: null });
  const loaded = useEvent(player, 'sourceLoad', null);
  const subtitleTrack = useEvent(player, 'subtitleTrackChange', { subtitleTrack: null });
  const [ended, setEnded] = useState(false);
  useEffect(() => {
    const sub = player.addListener('playToEnd', () => setEnded(true));
    return () => sub.remove();
  }, [player]);

  const duration = loaded?.duration ?? player.duration ?? 0;
  const track = loaded?.availableVideoTracks?.[0];
  const size = useMemo(() => fileSize(path), [path]);
  const subtitle = [track?.size?.height ? `${track.size.height}p` : '', size ? formatBytes(size) : ''].filter(Boolean).join(' · ');
  const subtitles = loaded?.availableSubtitleTracks ?? [];

  // ---- Controls ----
  const [controls, setControls] = useState(true);
  const [locked, setLocked] = useState(false);
  const [shownAt, setShownAt] = useState(0);
  /** Keeps the controls up for a while longer (after any control is used). */
  const poke = useCallback(() => {
    setControls(true);
    setShownAt(Date.now());
  }, []);
  useEffect(() => {
    if (!controls || !isPlaying || locked) return;
    const t = setTimeout(() => setControls(false), HIDE_AFTER_MS);
    return () => clearTimeout(t);
  }, [controls, isPlaying, locked, shownAt]);

  const [speedIndex, setSpeedIndex] = useState(0);
  const [fill, setFill] = useState(false);
  const [landscape, setLandscapeState] = useState(false);
  // Rotates while asked; leaving the player always returns to portrait.
  useEffect(() => {
    setLandscape(landscape);
    return () => setLandscape(false);
  }, [landscape]);

  const togglePlay = () => {
    poke();
    if (isPlaying) player.pause();
    else {
      if (ended) player.replay();
      else player.play();
      setEnded(false);
    }
  };

  return {
    player,
    name: basename(path),
    subtitle,
    playing: isPlaying,
    current: time.currentTime,
    duration,
    buffered: duration > 0 ? time.bufferedPosition / duration : 0,
    ended,
    togglePlay,
    skip: (seconds: number) => {
      poke();
      player.seekBy(seconds);
    },
    seekTo: (fraction: number) => {
      poke();
      seekVideo(player, fraction * duration);
      setEnded(false);
    },
    controls,
    toggleControls: () => (controls ? setControls(false) : poke()),
    poke,
    locked,
    toggleLock: () => {
      setLocked((l) => !l);
      poke();
    },
    speed: VIDEO_SPEEDS[speedIndex]!,
    cycleSpeed: () => {
      const next = (speedIndex + 1) % VIDEO_SPEEDS.length;
      setSpeedIndex(next);
      setVideoRate(player, VIDEO_SPEEDS[next]!);
      poke();
    },
    hasSubtitles: subtitles.length > 0,
    subtitlesOn: !!subtitleTrack.subtitleTrack,
    toggleSubtitles: () => {
      setVideoSubtitles(player, subtitleTrack.subtitleTrack ? null : (subtitles[0] ?? null));
      poke();
    },
    fill,
    landscape,
    toggleLandscape: () => {
      setLandscapeState((l) => !l);
      poke();
    },
    toggleFit: () => {
      setFill((f) => !f);
      poke();
    },
    openWith: () => openWithOtherApp(path),
  };
}
