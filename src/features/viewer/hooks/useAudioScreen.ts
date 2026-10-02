import { useAudioPlayerStatus } from 'expo-audio';
import { useEffect, useMemo, useSyncExternalStore } from 'react';

import { displayPath } from '@/features/access/utils/volumes';
import { useFavourite } from '@/features/favourites/hooks/useFavourite';

import {
  audioPlayer,
  audioSession,
  next,
  playAt,
  previous,
  startAudio,
  subscribeAudio,
  toggleRepeat,
  toggleShuffle,
} from '../services/audioSession';
import { openWithOtherApp } from '../services/openFile';
import { useFolderSiblings } from './useFolderSiblings';

/**
 * State for the audio player (AudioPlayer artboard): plays the tapped track, then the rest of its
 * folder; shuffle, repeat folder, seek, and lock-screen controls. Playback lives in the app-wide
 * audio session, so it carries on (with the mini player) after this screen closes.
 *
 * @param path - Absolute path of the tapped track.
 * @returns Queue (`folderLabel`, `tracks`, `index`, `upNext`), the current track (`currentPath`,
 *   `info`), playback (`playing`, `current`, `duration`), actions (`togglePlay`, `prev`, `next`,
 *   `seekTo(fraction)`, `play(index)`, `toggleShuffle`, `toggleRepeat`, `openWith`), modes
 *   (`shuffle`, `repeat`) and the heart (`favourite`, `toggleFavourite`).
 */
export function useAudioScreen(path: string) {
  const { folder, items, start } = useFolderSiblings(path, 'audio');
  const session = useSyncExternalStore(subscribeAudio, audioSession);
  const player = audioPlayer();
  const status = useAudioPlayerStatus(player);

  // Start the tapped track once its folder is listed (carries on if it's already playing).
  useEffect(() => {
    if (items.length > 0) startAudio(folder, items, start);
  }, [folder, items, start]);

  const ours = session.folder === folder && session.tracks.length > 0;
  const index = ours ? session.index : start;
  const count = items.length;
  const currentPath = ours && session.currentPath ? session.currentPath : path;
  const fav = useFavourite(items[index] ? currentPath : undefined);
  const info = ours ? session.info : null;

  const upNext = useMemo(() => {
    if (session.shuffle || count < 2) return [];
    const out: number[] = [];
    for (let k = 1; k <= 2 && k < count; k++) {
      const i = index + k;
      if (i < count) out.push(i);
      else if (session.repeat) out.push(i % count);
    }
    return out;
  }, [index, count, session.shuffle, session.repeat]);

  return {
    folderLabel: displayPath(folder),
    tracks: items,
    folder,
    index,
    upNext,
    currentPath,
    track: items[index],
    info,
    playing: status.playing,
    current: status.currentTime,
    duration: status.duration || (info ? info.durationMs / 1000 : 0),
    togglePlay: () => (status.playing ? player.pause() : player.play()),
    prev: previous,
    next,
    play: playAt,
    seekTo: (fraction: number) => player.seekTo(fraction * (status.duration || 0)),
    shuffle: session.shuffle,
    toggleShuffle,
    repeat: session.repeat,
    toggleRepeat,
    openWith: () => openWithOtherApp(currentPath),
    favourite: fav.favourite,
    toggleFavourite: fav.toggle,
  };
}
