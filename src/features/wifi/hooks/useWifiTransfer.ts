import * as Clipboard from 'expo-clipboard';
import { useFocusEffect } from 'expo-router';
import { getWifiTransfer, type WifiTransferStatus } from 'pandora-core';
import { useCallback, useRef, useState } from 'react';

import { notifyFileChanges } from '@/features/storage/services/fileChanges';

/** Status refresh while the screen shows, in ms. */
const POLL_MS = 1000;

const STOPPED: WifiTransferStatus = { running: false, url: '', pin: '', network: '', clients: [], log: [], error: '' };

/**
 * Wi-Fi transfer screen state (WifiTransfer artboard): starts the server when opened, polls its
 * status, reports uploaded files to the rest of the app, and copies the address.
 *
 * @returns Status, QR rows for the address, start / stop, copy and its feedback.
 */
export function useWifiTransfer() {
  const [status, setStatus] = useState<WifiTransferStatus>(STOPPED);
  const [qr, setQr] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const reported = useRef(new Set<string>());

  const read = useCallback(() => {
    const next = getWifiTransfer().status();
    // Uploads land on storage behind the app's back: tell search and the gallery once each.
    const fresh = next.log.filter((l) => l.upload && l.state === 'done' && !reported.current.has(l.id));
    if (fresh.length > 0) {
      fresh.forEach((l) => reported.current.add(l.id));
      notifyFileChanges({ added: fresh.map((l) => l.path) });
    }
    setStatus(next);
    return next;
  }, []);

  const start = useCallback(() => {
    const s = getWifiTransfer().start();
    setError(s.error);
    if (s.running) setQr(getWifiTransfer().qrRows(s.url));
    setStatus(s);
  }, []);

  useFocusEffect(
    useCallback(() => {
      // Opening the screen means "share now": start unless it already runs.
      const now = getWifiTransfer().status();
      if (now.running) {
        setQr(getWifiTransfer().qrRows(now.url));
        setStatus(now);
      } else start();
      const t = setInterval(read, POLL_MS);
      return () => clearInterval(t);
    }, [read, start]),
  );

  const stop = () => {
    getWifiTransfer().stop();
    setStatus({ ...STOPPED, log: status.log });
  };

  const copy = async () => {
    if (!status.url) return;
    await Clipboard.setStringAsync(status.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return { status, qr, error, start, stop, copy, copied };
}
