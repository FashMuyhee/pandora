/**
 * The app-wide audio session: one player and its queue (a folder of tracks), outside React so
 * music keeps playing after the player screen closes. The player screen and the mini player above
 * the dock both read it.
 */

import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { getStorageAccess, type AudioFileInfo, type FileEntry } from 'pandora-core';

import { joinPath } from '@/lib/files';

import { trackByline, trackTitle } from '../utils/audioLabels';
import { fileUri } from '@/lib/fileUri';

/** What is playing. Null fields while nothing is. */
export interface AudioSession {
  folder: string;
  tracks: FileEntry[];
  index: number;
  /** Absolute path of the current track; '' when idle. */
  currentPath: string;
  info: AudioFileInfo | null;
  shuffle: boolean;
  repeat: boolean;
}

const IDLE: AudioSession = { folder: '', tracks: [], index: 0, currentPath: '', info: null, shuffle: false, repeat: true };

let session: AudioSession = IDLE;
let player: AudioPlayer | null = null;
const listeners = new Set<() => void>();

function set(next: Partial<AudioSession>) {
  session = { ...session, ...next };
  listeners.forEach((l) => l());
}

/** The shared player, created on first use and kept for the life of the app. */
export function audioPlayer(): AudioPlayer {
  if (!player) {
    player = createAudioPlayer(null);
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(() => undefined);
    player.addListener('playbackStatusUpdate', (s) => {
      if (s.didJustFinish) next();
    });
  }
  return player;
}

/** Lock-screen and notification controls; on Android they keep playback alive in the background. */
function showOnLockScreen(info: AudioFileInfo | null) {
  const track = session.tracks[session.index];
  if (!track) return;
  audioPlayer().setActiveForLockScreen(true, {
    title: trackTitle(info, track.name),
    artist: trackByline(info),
    albumTitle: info?.album || undefined,
    artworkUrl: info?.artPath ? `file://${info.artPath}` : undefined,
  });
}

/** Loads and plays the track at `index`. */
function load(index: number) {
  const track = session.tracks[index];
  if (!track) return;
  const path = joinPath(session.folder, track.name);
  set({ index, currentPath: path, info: null });
  const p = audioPlayer();
  p.replace({ uri: fileUri(path) });
  p.play();
  showOnLockScreen(null);
  void getStorageAccess()
    .audioInfo(path)
    .then((info) => {
      if (session.currentPath !== path) return;
      set({ info });
      showOnLockScreen(info);
    })
    .catch(() => undefined);
}

/**
 * Plays a track from a folder. When that track is already the current one, playback carries on
 * (reopening the player from the mini player doesn't restart it).
 *
 * @param folder - Folder the tracks are in.
 * @param tracks - Its audio files, in play order.
 * @param index - Track to play.
 */
export function startAudio(folder: string, tracks: FileEntry[], index: number): void {
  const path = tracks[index] ? joinPath(folder, tracks[index].name) : '';
  if (path && path === session.currentPath) {
    set({ folder, tracks, index });
    return;
  }
  session = { ...session, folder, tracks };
  load(index);
}

/** Index after `from`, honouring shuffle and repeat; null at the end without repeat. */
function nextIndex(from: number): number | null {
  const count = session.tracks.length;
  if (session.shuffle && count > 1) {
    let r = from;
    while (r === from) r = Math.floor(Math.random() * count);
    return r;
  }
  if (from + 1 < count) return from + 1;
  return session.repeat ? 0 : null;
}

/** Skips to the next track (stops after the last unless repeating). */
export function next(): void {
  const n = nextIndex(session.index);
  if (n !== null) load(n);
}

/** Restarts the track, or goes to the previous one near its start. */
export function previous(): void {
  const p = audioPlayer();
  const count = session.tracks.length;
  if (p.currentTime > 3 || count < 2) p.seekTo(0);
  else load((session.index - 1 + count) % count);
}

/**
 * Plays another track of the queue.
 *
 * @param index - Track index.
 */
export function playAt(index: number): void {
  load(index);
}

export const toggleShuffle = () => set({ shuffle: !session.shuffle });
export const toggleRepeat = () => set({ repeat: !session.repeat });

/** Stops playback and ends the session (the mini player goes away). */
export function stopAudio(): void {
  if (player) {
    player.pause();
    player.setActiveForLockScreen(false);
  }
  set(IDLE);
}

/**
 * Subscribes to session changes (for `useSyncExternalStore`).
 *
 * @param listener - Called after every change.
 * @returns Unsubscribe.
 */
export function subscribeAudio(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The current session (stable between changes). */
export const audioSession = (): AudioSession => session;
