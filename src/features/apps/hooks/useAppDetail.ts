import { useCallback, useEffect, useState } from 'react';

import { useToast } from '@/components/feedback/useToast';
import { displayPath } from '@/features/access/utils/volumes';
import { goBack } from '@/lib/navigation';

import { backupApk, openAppSettings, shareApk, uninstallApp } from '../services/appActions';
import { useInstalledApps } from './useInstalledApps';

/**
 * One installed app (AppDetail artboard): its sizes and dates, and backup / share / settings /
 * uninstall. Leaves the screen once the app is gone (uninstalled).
 *
 * @param pkg - Package name.
 * @returns `app` (undefined while reading or once uninstalled), `usageAccess`, `backup()` with
 *   `backupState` / `backupPath`, `share()`, `openSettings()`, `uninstall()` and `toast`.
 */
export function useAppDetail(pkg: string) {
  const { apps, usageAccess } = useInstalledApps();
  const [backupState, setBackupState] = useState<'idle' | 'working' | 'done'>('idle');
  const [backupPath, setBackupPath] = useState('');
  const toast = useToast();
  const app = apps?.find((a) => a.packageName === pkg);
  const gone = apps !== null && !app;

  const backup = useCallback(async () => {
    if (backupState === 'working') return;
    setBackupState('working');
    const path = await backupApk(pkg);
    setBackupState(path ? 'done' : 'idle');
    setBackupPath(path ? displayPath(path) : '');
    if (!path) toast.show("Couldn't back up the APK");
  }, [backupState, pkg, toast]);

  const share = useCallback(async () => {
    if (!(await shareApk(pkg))) toast.show("Couldn't share the APK");
  }, [pkg, toast]);

  useEffect(() => {
    if (gone) goBack();
  }, [gone]);

  return {
    app,
    usageAccess,
    backup: () => void backup(),
    backupState,
    backupPath,
    share: () => void share(),
    openSettings: () => {
      if (!openAppSettings(pkg)) toast.show("Couldn't open App info");
    },
    uninstall: () => {
      if (!uninstallApp(pkg)) toast.show("Couldn't start the uninstall");
    },
    toast: toast.message,
  };
}
