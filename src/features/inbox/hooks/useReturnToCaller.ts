import { router, useNavigation } from 'expo-router';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { setRootBackHandler } from '@/lib/navigation';

import { returnToCaller } from '../services/inbox';

/**
 * Longest wait after the screen starts closing before Pandora goes to the background: past the
 * close transition (150 ms), in case the stack keeps the closed screen mounted a little longer.
 */
const CLOSE_SETTLE_MS = 600;

/**
 * Makes a screen opened for another app ("Open with" from WhatsApp, Gmail…) behave like part of
 * that app: closing it sends Pandora to the background so the user lands back where they came
 * from.
 *
 * - Opened over Pandora's own screens: the screen closes first, then Pandora goes to the
 *   background, so it reopens where the user left it.
 * - Launched just for the file (nothing under it): Pandora goes to the background right away and
 *   Home replaces the screen the next time Pandora comes to the front.
 *
 * Pandora never goes to the background while a screen transition runs: on a phone that left the
 * stack blank (or stale) when the app came back.
 *
 * @param enabled - True when the screen was opened for another app (`external=1`).
 */
export function useReturnToCaller(enabled: boolean): void {
  const navigation = useNavigation();

  useEffect(() => {
    if (!enabled) return;
    // Once handed back, never again: swapping Home in later removes this screen too.
    let handedBack = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const handBack = () => {
      if (handedBack) return;
      handedBack = true;
      returnToCaller();
    };
    const leave = () => {
      if (timer === undefined) return;
      clearTimeout(timer);
      timer = undefined;
      handBack();
    };
    const unsubscribe = navigation.addListener('beforeRemove', () => {
      if (handedBack || timer !== undefined) return;
      timer = setTimeout(leave, CLOSE_SETTLE_MS);
    });
    if (!router.canGoBack()) {
      setRootBackHandler(() => {
        handBack();
        // Home takes over once Pandora is on screen again, so the swap animates while visible.
        const sub = AppState.addEventListener('change', (state) => {
          if (state !== 'active') return;
          sub.remove();
          router.replace('/');
        });
        return true;
      });
    }
    return () => {
      unsubscribe();
      setRootBackHandler(null);
      // Unmounted: the close transition is over.
      leave();
    };
  }, [enabled, navigation]);
}
