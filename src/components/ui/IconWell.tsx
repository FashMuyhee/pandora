import { View, type StyleProp, type ViewStyle } from 'react-native';

import { Icon, type IconName } from './Icon';

/** Props for `IconWell`. */
export interface IconWellProps {
  icon: IconName;
  /** Box edge in px. */
  size: number;
  /** Corner radius in px. */
  radius: number;
  /** Box fill. */
  background: string;
  /** Icon stroke colour. */
  color: string;
  /** Icon size in px (defaults to roughly half the box). */
  iconSize?: number;
  strokeWidth?: number;
  /** Extra box style (border, shadow, margins). */
  style?: StyleProp<ViewStyle>;
}

/**
 * Icon centred in a tinted rounded square: the leading visual of rows, cards and empty states
 * throughout the design.
 */
export function IconWell({ icon, size, radius, background, color, iconSize, strokeWidth, style }: IconWellProps) {
  return (
    <View
      style={[
        { width: size, height: size, borderRadius: radius, backgroundColor: background, alignItems: 'center', justifyContent: 'center' },
        style,
      ]}
    >
      <Icon name={icon} size={iconSize ?? Math.round(size * 0.48)} color={color} strokeWidth={strokeWidth} />
    </View>
  );
}
