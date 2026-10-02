/** Pure helpers for the Checksums section. */

import type { ChecksumJob } from 'pandora-core';

/** The digests a checksum job produces, in display order. */
export const ALGORITHMS = [
  { key: 'md5', label: 'MD5' },
  { key: 'sha1', label: 'SHA-1' },
  { key: 'sha256', label: 'SHA-256' },
] as const;

/** One of `ALGORITHMS`' keys. */
export type Algorithm = (typeof ALGORITHMS)[number]['key'];

/**
 * Which digest a pasted checksum matches, ignoring case, spaces and a "sha256:"-style prefix.
 *
 * @param job - A finished job.
 * @param text - Clipboard text.
 * @returns The matching algorithm, or null.
 */
export function matchDigest(job: ChecksumJob, text: string): Algorithm | null {
  const clean = text.trim().toLowerCase().replace(/^[a-z0-9-]+:/, '').replace(/\s+/g, '');
  if (!clean) return null;
  return ALGORITHMS.find((a) => job[a.key] === clean)?.key ?? null;
}

/**
 * Fraction of the file read so far.
 *
 * @param job - A job (any state).
 * @returns 0–1.
 */
export function jobFraction(job: ChecksumJob): number {
  return job.bytesTotal > 0 ? Math.min(1, job.bytesDone / job.bytesTotal) : job.state === 'done' ? 1 : 0;
}
