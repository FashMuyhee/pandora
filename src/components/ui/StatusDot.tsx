import { View } from 'react-native';

/** Props for `StatusDot`. */
export interface StatusDotProps {
  color: string;
  /** Diameter in px (default 8). */
  size?: number;
}

/** Solid coloured dot for legends and status labels. */
export function StatusDot({ color, size = 8 }: StatusDotProps) {
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }} />;
}
