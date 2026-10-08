import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Sheet chrome above the content: grabber + top padding. */
export const SHEET_TOP_PAD = 28;
/** Space under the last control, before the gesture-bar inset. */
export const SHEET_BOTTOM_PAD = 18;
/** Gap kept between a full-height sheet and the status bar, so it still reads as a sheet. */
const TOP_GAP = 24;

/**
 * Tallest the scrolling body of an `'auto'` sheet may grow before it scrolls instead.
 *
 * TrueSheet clamps an auto detent to the window, so content taller than that used to be
 * clipped with no way to reach the bottom rows. Capping the body's ScrollView to the room
 * the sheet actually has keeps auto-sizing for short sheets and makes tall ones scroll.
 *
 * @returns The max height, in dp, for the sheet's inner ScrollView.
 */
export function useSheetScrollHeight(): number {
  const { height } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  return Math.max(160, height - top - TOP_GAP - SHEET_TOP_PAD - SHEET_BOTTOM_PAD - bottom);
}
