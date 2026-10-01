import { View, type StyleProp, type ViewStyle } from 'react-native';

/** Props for `PlayBadge`. */
export interface PlayBadgeProps {
  /** Circle diameter in px; the triangle scales with it. */
  size: number;
  /** dark: translucent black circle, white triangle (over thumbnails). light: the inverse. */
  variant?: 'dark' | 'light';
  /** Positioning style from the parent. */
  style?: StyleProp<ViewStyle>;
}

/** Round "play" badge that marks a video thumbnail. */
export function PlayBadge({ size, variant = 'dark', style }: PlayBadgeProps) {
  const dark = variant === 'dark';
  return (
    <View
      pointerEvents="none"
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: dark ? 'rgba(0,0,0,0.45)' : 'rgba(255,255,255,0.88)',
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      {/* A border triangle, nudged right so it looks optically centred. */}
      <View
        style={{
          marginLeft: size * 0.08,
          borderLeftWidth: size * 0.34,
          borderTopWidth: size * 0.22,
          borderBottomWidth: size * 0.22,
          borderLeftColor: dark ? '#FFFFFF' : '#0A0A0C',
          borderTopColor: 'transparent',
          borderBottomColor: 'transparent',
        }}
      />
    </View>
  );
}
