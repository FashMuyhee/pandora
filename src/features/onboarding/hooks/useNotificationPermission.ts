import { useCallback, useEffect, useState } from 'react';
import { PermissionsAndroid, Platform } from 'react-native';

/** Android 13+ needs a runtime grant to post notifications; older versions allow it by default. */
const NEEDS_RUNTIME_PERMISSION = Platform.OS === 'android' && Number(Platform.Version) >= 33;

/**
 * Notification permission state for the onboarding step.
 *
 * @returns `allowed` (checked on mount) and `request()`, which shows the system prompt and
 *   updates `allowed` with the answer.
 */
export function useNotificationPermission() {
  // Without a runtime permission there is nothing to ask: start (and stay) allowed.
  const [allowed, setAllowed] = useState(!NEEDS_RUNTIME_PERMISSION);

  useEffect(() => {
    if (NEEDS_RUNTIME_PERMISSION) PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS).then(setAllowed);
  }, []);

  const request = useCallback(async () => {
    if (!NEEDS_RUNTIME_PERMISSION) return setAllowed(true);
    const result = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
    setAllowed(result === PermissionsAndroid.RESULTS.GRANTED);
  }, []);

  return { allowed, request };
}
