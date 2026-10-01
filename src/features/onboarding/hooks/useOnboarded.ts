import { useMMKVBoolean } from 'react-native-mmkv';

import { keys, store } from '@/lib/store';

/**
 * Reactive "has the user finished onboarding" flag.
 *
 * @returns True once `finishOnboarding()` has run on this device.
 */
export function useOnboarded(): boolean {
  const [done] = useMMKVBoolean(keys.onboarded, store);
  return done ?? false;
}
