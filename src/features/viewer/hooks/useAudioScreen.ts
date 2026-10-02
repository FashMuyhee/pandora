import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { displayPath } from '@/features/access/utils/volumes';
import { useFavourite } from '@/features/favourites/hooks/useFavourite';
import { joinPath } from '@/lib/files';

import { openWithOtherApp } from '../services/openFile';
import { trackByline, trackTitle } from '../utils/audioLabels';
import { useAudioInfo } from './useAudioInfo';
import { useFolderSiblings } from './useFolderSiblings';

/** Restarting the track instead of going back happens past this many seconds. */
const RESTART_AFTER_S = 3;

/**
 * State for the audio player (AudioPlayer artboard): plays the tapped track, then the rest of its
 * folder; shuffle, repeat folder, seek, and lock-screen controls with background playback.
 *
 * @param path - Absolute path of the tapped track.
 * @returns Queue (`folderLabel`, `tracks`, `index`, `upNext`), the current track (`currentPath`,
 *   `info`), playback (`playing`, `current`, `duration`), actions (`togglePlay`, `prev`, `next`,
 *   `seekTo(fraction)`, `play(index)`, `toggleShuffle`, `toggleRepeat`, `openWith`), modes
 *   (`shuffle`, `repeat`) and the heart (`favourite`, `toggleFavourite`).
 */
export function useAudioScreen(path: string) {
  const { folder, items, start } = useFolderSiblings(path, 'audio');
  const listKey = `${items.length}:${start}`;
  const [pick, setPick] = useState({ key: listKey, index: start });
  const index = pick.key === listKey ? pick.index : start;
  const play = useCallback((i: number) => setPick({ key: listKey, index: i }), [listKey]);

  const track = items[index];
  const currentPath = track ? joinPath(folder, track.name) : path;
  const info = useAudioInfo(currentPath);
  const fav = useFavourite(track ? currentPath : undefined);

  const player = useAudioPlayer({ uri: `file://${path}` });
  const status = useAudioPlayerStatus(player);

  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(true);

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(() => undefined);
  }, []);

  // Swap the source when the track changes (the first one is loaded by the hook itself).
  const loaded = useRef(path);
  useEffect(() => {
    if (loaded.current !== currentPath) {
      loaded.current = currentPath;
      player.replace({ uri: `file://${currentPath}` });
    }
    player.play();
  }, [player, currentPath]);

  // Lock screen / notification controls, needed on Android to keep playing in the background.
  useEffect(() => {
    if (!track) return;
    player.setActiveForLockScreen(true, {
      title: trackTitle(info, track.name),
      artist: trackByline(info),
      albumTitle: info?.album || undefined,
      artworkUrl: info?.artPath ? `file://${info.artPath}` : undefined,
    });
  }, [player, track, info]);
  useEffect(() => () => player.setActiveForLockScreen(false), [player]);

  const count = items.length;
  const nextIndex = useCallback(
    (from: number) => {
      if (shuffle && count > 1) {
        let r = from;
        while (r === from) r = Math.floor(Math.random() * count);
        return r;
      }
      if (from + 1 < count) return from + 1;
      return repeat ? 0 : null;
    },
    [shuffle, repeat, count],
  );

  const next = useCallback(() => {
    const n = nextIndex(index);
    if (n !== null) play(n);
  }, [index, nextIndex, play]);

  // Advance when a track ends; stop after the last one unless repeating.
  useEffect(() => {
    const sub = player.addListener('playbackStatusUpdate', (s) => {
      if (s.didJustFinish) next();
    });
    return () => sub.remove();
  }, [player, next]);

  const upNext = useMemo(() => {
    if (shuffle || count < 2) return [];
    const out: number[] = [];
    for (let k = 1; k <= 2 && k < count; k++) {
      const i = index + k;
      if (i < count) out.push(i);
      else if (repeat) out.push(i % count);
    }
    return out;
  }, [index, count, shuffle, repeat]);

  return {
    folderLabel: displayPath(folder),
    tracks: items,
    folder,
    index,
    upNext,
    currentPath,
    track,
    info,
    playing: status.playing,
    current: status.currentTime,
    duration: status.duration || (info ? info.durationMs / 1000 : 0),
    togglePlay: () => (status.playing ? player.pause() : player.play()),
    prev: () => {
      if (status.currentTime > RESTART_AFTER_S || count < 2) player.seekTo(0);
      else play((index - 1 + count) % count);
    },
    next,
    play,
    seekTo: (fraction: number) => player.seekTo(fraction * (status.duration || 0)),
    shuffle,
    toggleShuffle: () => setShuffle((s) => !s),
    repeat,
    toggleRepeat: () => setRepeat((r) => !r),
    openWith: () => openWithOtherApp(currentPath),
    favourite: fav.favourite,
    toggleFavourite: fav.toggle,
  };
}
