import { useMMKVBoolean } from 'react-native-mmkv';

import { keys, store } from '@/lib/store';

export function useOnboarded(): boolean {
  const [done] = useMMKVBoolean(keys.onboarded, store);
  return done ?? false;
}

/**
 * Marks onboarding done. The root Stack's protected groups react to the flag and swap the
 * onboarding stack for the app, so there is no way "back" into onboarding.
 */
export function finishOnboarding() {
  store.set(keys.onboarded, true);
}
