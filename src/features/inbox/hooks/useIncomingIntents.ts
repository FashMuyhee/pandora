import { useEffect } from 'react';
import { AppState } from 'react-native';

import { handlePendingIntent, listenForIntents } from '../services/inbox';

/**
 * Opens files other apps share with Pandora or open in it: once on mount (the intent that
 * launched the app), whenever a new one arrives, and on returning to the foreground.
 *
 * @param enabled - Only once onboarding is done (the screens it opens need it).
 */
export function useIncomingIntents(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return;
    // A tick later, so the router has mounted the stack the screens push onto.
    const run = () => setTimeout(() => void handlePendingIntent().catch(() => undefined), 50);
    run();
    listenForIntents(run);
    const sub = AppState.addEventListener('change', (s) => s === 'active' && run());
    return () => sub.remove();
  }, [enabled]);
}
