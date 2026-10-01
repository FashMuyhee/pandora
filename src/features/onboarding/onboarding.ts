import { keys, store } from '@/lib/store';

/**
 * Marks onboarding done. The root stack's protected groups react to the flag and swap the
 * onboarding stack for the app, so there is no way "back" into onboarding.
 */
export function finishOnboarding(): void {
  store.set(keys.onboarded, true);
}
