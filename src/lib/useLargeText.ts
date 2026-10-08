import { useWindowDimensions } from 'react-native';

/** System font scale from which side-by-side layouts should stack instead. */
export const LARGE_TEXT_SCALE = 1.3;

/**
 * Whether the user runs a large system font size (Settings → Display → Font size), so layouts
 * that place text beside a fixed-size element (a QR code, an image) can stack instead of
 * squeezing the text into a narrow column.
 *
 * @returns True at or above `LARGE_TEXT_SCALE`; updates when the setting changes.
 */
export function useLargeText(): boolean {
  return useWindowDimensions().fontScale >= LARGE_TEXT_SCALE;
}
