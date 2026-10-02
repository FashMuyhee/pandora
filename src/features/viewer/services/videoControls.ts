/**
 * Setters for an expo-video player. Kept out of hooks: the React Compiler treats values returned
 * by hooks as immutable, but the player is a native object driven by assigning properties.
 */

import type { SubtitleTrack, VideoPlayer } from 'expo-video';

/**
 * Jumps to a time.
 *
 * @param player - The player.
 * @param seconds - Target position.
 */
export function seekVideo(player: VideoPlayer, seconds: number): void {
  player.currentTime = seconds;
}

/**
 * Changes the playback speed.
 *
 * @param player - The player.
 * @param rate - 1 is normal speed.
 */
export function setVideoRate(player: VideoPlayer, rate: number): void {
  player.playbackRate = rate;
}

/**
 * Shows a subtitle track, or hides subtitles.
 *
 * @param player - The player.
 * @param track - Track to show, or null for none.
 */
export function setVideoSubtitles(player: VideoPlayer, track: SubtitleTrack | null): void {
  player.subtitleTrack = track;
}
