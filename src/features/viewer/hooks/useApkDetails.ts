import * as Clipboard from 'expo-clipboard';
import { useFocusEffect } from 'expo-router';
import { getStorageAccess, type ApkInfo, type ApkInstallResult } from 'pandora-core';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useToast } from '@/components/feedback/useToast';
import { displayPath } from '@/features/access/utils/volumes';
import { holdLocks } from '@/features/security/services/lockHold';
import { basename } from '@/lib/files';

import { extractApk } from '../services/apkExtract';
import { fileSize } from '../services/fileInfo';
import { openWithOtherApp } from '../services/openFile';
import { apkChips } from '../utils/apkLabels';

/** How many permissions show before "Show all". */
export const PERMISSIONS_PREVIEW = 5;

/**
 * State for APK details (ApkDetails artboard): the parsed APK, permissions list, signature copy,
 * install and open.
 *
 * @param path - Absolute path of the APK.
 * @returns `info` (null while reading), `name`, `chips`, permission state (`expanded`, `toggle(i)`,
 *   `showAll`, `toggleAll`, `sensitiveCount`), `copied` / `copySignature`, `install()`,
 *   `installState` (last install attempt unless it started fine: 'needsPermission' or 'failed'), `open()`, `openWith()`, `extract()` / `extracting`, and `toast` (message or null).
 */
export function useApkDetails(path: string) {
  const [info, setInfo] = useState<ApkInfo | null>(null);
  const size = useMemo(() => fileSize(path), [path]);

  const read = useCallback(() => {
    let live = true;
    getStorageAccess()
      .apkInfo(path)
      .then((i) => live && setInfo(i))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [path]);
  // Re-read on focus: coming back from the installer changes "installed" and "same signer".
  useFocusEffect(read);

  const [expanded, setExpanded] = useState<ReadonlySet<number>>(new Set([0]));
  const toggle = (i: number) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (!next.delete(i)) next.add(i);
      return next;
    });
  const [showAll, setShowAll] = useState(false);

  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const copySignature = () => {
    if (!info?.certSha256) return;
    Clipboard.setStringAsync(info.certSha256).catch(() => undefined);
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  };

  const [installState, setInstallState] = useState<ApkInstallResult | null>(null);
  const install = () => {
    // The installer (or the "Install unknown apps" page) backgrounds Pandora; don't lock on the way.
    holdLocks();
    const result = getStorageAccess().installApk(path);
    setInstallState(result === 'started' ? null : result);
  };

  const toast = useToast();
  const [extracting, setExtracting] = useState(false);
  const extract = async () => {
    if (!info || info.error || extracting) return;
    setExtracting(true);
    const dest = await extractApk(path, info);
    setExtracting(false);
    toast.show(dest ? `Extracted to ${displayPath(dest)}` : "Couldn't extract this APK");
  };

  return {
    info,
    name: basename(path),
    chips: info && !info.error ? apkChips(info, size) : [],
    expanded,
    toggle,
    showAll,
    toggleAll: () => setShowAll((s) => !s),
    sensitiveCount: info?.permissions.filter((p) => p.sensitive).length ?? 0,
    copied,
    copySignature,
    install,
    installState,
    open: () => info && getStorageAccess().launchApp(info.packageName),
    openWith: () => openWithOtherApp(path),
    extract,
    extracting,
    toast: toast.message,
  };
}
