import Constants from 'expo-constants';
import { useState } from 'react';

import { basename } from '@/lib/files';
import { formatBytes } from '@/lib/format';

import { exportLogs } from '../services/logs';

/** Rows of the About page that open in place. */
export type AboutSection = 'whatsNew' | 'privacy';

/**
 * About page state: which row or licence is open, and exporting logs.
 *
 * @returns Version line, open section / licence, toggles and the log export state.
 */
export function useAbout() {
  const [section, setSection] = useState<AboutSection | null>(null);
  const [license, setLicense] = useState<number | null>(null);
  const [logs, setLogs] = useState<{ state: 'idle' | 'working' | 'done' | 'failed'; note: string }>({ state: 'idle', note: 'Recent log lines, for bug reports' });

  const version = Constants.expoConfig?.version ?? '1.0.0';
  const build = Constants.expoConfig?.android?.versionCode;

  const runExport = async () => {
    setLogs({ state: 'working', note: 'Saving…' });
    const saved = await exportLogs();
    setLogs(saved ? { state: 'done', note: `Download/${basename(saved.path)} · ${formatBytes(saved.bytes)}` } : { state: 'failed', note: "Couldn't save the logs" });
  };

  return {
    versionLine: build ? `${version} (${build}) · Android` : `${version} · Android`,
    section,
    toggleSection: (s: AboutSection) => setSection((cur) => (cur === s ? null : s)),
    license,
    toggleLicense: (i: number) => setLicense((cur) => (cur === i ? null : i)),
    logs,
    runExport,
  };
}
