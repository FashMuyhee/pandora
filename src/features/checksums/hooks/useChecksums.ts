import * as Clipboard from 'expo-clipboard';
import { getPandoraCore, type ChecksumJob } from 'pandora-core';
import { useCallback, useEffect, useRef, useState } from 'react';

import { matchDigest, type Algorithm } from '../utils/checksums';

/** How often a running job is polled, in ms. */
const POLL_MS = 150;

/**
 * MD5, SHA-1 and SHA-256 of one file, computed natively in one read. Nothing runs until
 * `compute()`; leaving (unmount) or switching files cancels a running job.
 *
 * @param path - The file.
 * @returns `job` (null before Compute), `compute()`, `cancel()`, `copy(algorithm)`,
 *   `copied` (the algorithm just copied) and `compareClipboard()`, which resolves to whether the
 *   clipboard held one of the digests and marks it in `matched`.
 */
export function useChecksums(path: string) {
  // Results remember their file, so switching files shows a fresh section without an effect.
  const [state, setState] = useState<{ path: string; job: ChecksumJob | null; matched: Algorithm | null }>({ path, job: null, matched: null });
  const [copied, setCopied] = useState<Algorithm | null>(null);
  const jobId = useRef<string | null>(null);
  const job = state.path === path ? state.job : null;
  const matched = state.path === path ? state.matched : null;
  const setJob = useCallback((next: ChecksumJob | null) => setState((s) => ({ ...s, job: next })), []);
  const setMatched = useCallback((next: Algorithm | null) => setState((s) => ({ ...s, matched: next })), []);

  // Leaving or switching files stops a running job for the old one.
  useEffect(() => {
    return () => {
      if (jobId.current) getPandoraCore().cancelChecksum(jobId.current);
      jobId.current = null;
      // The cancelled job is no longer polled; drop its last "running" snapshot so coming back to
      // that file shows Compute again instead of a progress bar frozen forever.
      setState((s) => (s.job?.state === 'running' ? { ...s, job: null } : s));
    };
  }, [path]);

  useEffect(() => {
    if (job?.state !== 'running' || !jobId.current) return;
    const id = jobId.current;
    const timer = setInterval(() => {
      const next = getPandoraCore().getChecksum(id);
      if (next) setJob(next);
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [job?.state, setJob]);

  const compute = useCallback(() => {
    const core = getPandoraCore();
    if (jobId.current) core.cancelChecksum(jobId.current);
    jobId.current = core.startChecksum(path);
    setState({ path, job: core.getChecksum(jobId.current) ?? null, matched: null });
  }, [path]);

  const cancel = useCallback(() => {
    if (jobId.current) getPandoraCore().cancelChecksum(jobId.current);
  }, []);

  const copy = useCallback(
    (algorithm: Algorithm) => {
      if (!job || job.state !== 'done') return;
      Clipboard.setStringAsync(job[algorithm]).catch(() => undefined);
      setCopied(algorithm);
      setTimeout(() => setCopied((c) => (c === algorithm ? null : c)), 1600);
    },
    [job],
  );

  const compareClipboard = useCallback(async () => {
    if (!job || job.state !== 'done') return false;
    const text = await Clipboard.getStringAsync().catch(() => '');
    const hit = matchDigest(job, text);
    setMatched(hit);
    return !!hit;
  }, [job, setMatched]);

  return { job, compute, cancel, copy, copied, matched, compareClipboard };
}
