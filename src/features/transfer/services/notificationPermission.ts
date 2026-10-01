/** Asks once for permission to show the transfer progress notification (Android 13+). */

import { PermissionsAndroid, Platform } from 'react-native';

let asked = false;

/**
 * Requests POST_NOTIFICATIONS the first time a transfer is queued in this session. Transfers run
 * either way; without it the progress notification is just hidden.
 */
export function ensureNotificationPermission(): void {
  if (asked || Platform.OS !== 'android' || Number(Platform.Version) < 33) return;
  asked = true;
  const permission = PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS;
  PermissionsAndroid.check(permission)
    .then((granted) => (granted ? undefined : PermissionsAndroid.request(permission)))
    .catch(() => {});
}
