/** Rotating the video player into landscape (the rest of the app stays portrait). */

import * as ScreenOrientation from 'expo-screen-orientation';

/**
 * Turns the screen to landscape (either side, following the sensor) or back to portrait.
 *
 * @param landscape - True for landscape, false to restore portrait.
 */
export function setLandscape(landscape: boolean): void {
  void ScreenOrientation.lockAsync(
    landscape ? ScreenOrientation.OrientationLock.LANDSCAPE : ScreenOrientation.OrientationLock.PORTRAIT_UP,
  ).catch(() => undefined);
}
