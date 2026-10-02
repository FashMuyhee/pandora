import { useFocusEffect } from 'expo-router';
import { getAppManager } from 'pandora-core';
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';

import { appsSnapshot, reloadApps, subscribeApps } from '../services/appList';

/**
 * Installed apps, read again on focus and whenever Pandora returns to the foreground (after an
 * uninstall dialog, App info or the Usage access page).
 *
 * @returns `apps` (null before the first read) and `usageAccess` (sizes and last use available).
 */
export function useInstalledApps() {
  const apps = useSyncExternalStore(subscribeApps, appsSnapshot);
  const [usageAccess, setUsageAccess] = useState(() => getAppManager().hasUsageAccess());

  const refresh = useCallback(() => {
    setUsageAccess(getAppManager().hasUsageAccess());
    void reloadApps();
  }, []);

  useFocusEffect(refresh);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => s === 'active' && refresh());
    return () => sub.remove();
  }, [refresh]);

  return { apps, usageAccess };
}
