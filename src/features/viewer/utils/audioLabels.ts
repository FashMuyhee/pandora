/** Labels for the audio player. Pure, no React. */

import type { AudioFileInfo } from 'pandora-core';

import { extensionOf } from '@/lib/files';

/**
 * Track title: the title tag, else the file name without its extension.
 *
 * @param info - Tags, or null while loading.
 * @param name - File name.
 * @returns The title to show.
 */
export function trackTitle(info: AudioFileInfo | null, name: string): string {
  if (info?.title) return info.title;
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(0, dot) : name;
}

/**
 * "Artist · Album", whichever are tagged.
 *
 * @param info - Tags, or null while loading.
 * @returns The line, or "Unknown artist".
 */
export function trackByline(info: AudioFileInfo | null): string {
  const parts = [info?.artist, info?.album].filter(Boolean);
  return parts.length ? parts.join(' · ') : 'Unknown artist';
}

/**
 * Stream details as in the design: "FLAC · 24-bit · 48 kHz" or "MP3 · 320 kbps · 44.1 kHz".
 *
 * @param info - Stream details, or null while loading.
 * @param name - File name (format fallback).
 * @returns The mono format line.
 */
export function formatLine(info: AudioFileInfo | null, name: string): string {
  const format = extensionOf(name).toUpperCase();
  if (!info) return format;
  const parts = [format];
  if (info.bitsPerSample > 0) parts.push(`${info.bitsPerSample}-bit`);
  else if (info.bitrate > 0) parts.push(`${Math.round(info.bitrate / 1000)} kbps`);
  if (info.sampleRate > 0) parts.push(`${Number((info.sampleRate / 1000).toFixed(1))} kHz`);
  return parts.join(' · ');
}

/**
 * Bar heights for the waveform-style seek bar. Decorative (not real loudness): stable per track
 * so the shape doesn't jump while playing.
 *
 * @param seed - Track name.
 * @param count - Number of bars.
 * @returns Heights between 0.35 and 1.
 */
export function waveBars(seed: string, count: number): number[] {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) % 1000;
  return Array.from({ length: count }, (_, i) => 0.35 + 0.35 * Math.abs(Math.sin(i * 0.61 + h)) + 0.3 * Math.abs(Math.sin(i * 1.7 + 1.3 + h * 2)));
}
