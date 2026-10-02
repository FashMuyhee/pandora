import { Image } from 'expo-image';

/** Props for `AppIcon`. */
export interface AppIconProps {
  /** `file://` URI of the icon PNG. */
  uri: string;
  /** Edge in px. */
  size: number;
  /** Corner radius in px, like a launcher icon. */
  radius: number;
  /** Called when the PNG can't be decoded, so the caller can fall back to the kind icon. */
  onError: () => void;
}

/** An APK's app icon, drawn in place of the generic APK glyph. */
export function AppIcon({ uri, size, radius, onError }: AppIconProps) {
  return (
    <Image
      source={{ uri }}
      recyclingKey={uri}
      contentFit="contain"
      transition={120}
      onError={onError}
      accessibilityIgnoresInvertColors
      style={{ width: size, height: size, borderRadius: radius }}
    />
  );
}
