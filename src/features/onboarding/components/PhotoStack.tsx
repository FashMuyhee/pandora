import { Image } from 'expo-image';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Icon, type IconName } from '@/components/ui/Icon';
import { useSpringRotation } from '@/lib/motion';
import { useTheme } from '@/theme';

const LEFT = require('@/assets/images/onboarding/photo-2.jpg');
const RIGHT = require('@/assets/images/onboarding/photo-1.jpg');
const CENTER = require('@/assets/images/onboarding/photo-4.jpg');

/** Props for `PhotoStack`. */
export interface PhotoStackProps {
  /** Icon in the badge over the photos. */
  badge: IconName;
  badgeColor: string;
  /** Multiplier for how far the side photos fan out (default 1). */
  spread?: number;
}

/**
 * Three fanned photos with a badge (Onboarding artboard, 300 px tall). The badge swaps to a
 * green check once access is granted.
 */
export function PhotoStack({ badge, badgeColor, spread = 1 }: PhotoStackProps) {
  const theme = useTheme();
  const left = useSpringRotation(-10 * spread, theme.springs.smooth, theme.reduceMotion);
  const right = useSpringRotation(9 * spread, theme.springs.smooth, theme.reduceMotion);
  const shadow = theme.isDark ? 'rgba(0,0,0,0.55)' : 'rgba(10,10,12,0.18)';

  return (
    <View aria-hidden style={{ height: 300, marginTop: 8, alignSelf: 'center', width: 342 }}>
      <Animated.View style={[{ position: 'absolute', left: 18, top: 60, boxShadow: `0 18px 40px ${shadow}`, borderRadius: 24 }, left]}>
        <Image source={LEFT} contentFit="cover" style={{ width: 150, height: 190, borderRadius: 24 }} />
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', left: 186, top: 50, boxShadow: `0 18px 40px ${shadow}`, borderRadius: 24 }, right]}>
        <Image source={RIGHT} contentFit="cover" style={{ width: 150, height: 190, borderRadius: 24 }} />
      </Animated.View>
      <View style={{ position: 'absolute', left: 96, top: 24, boxShadow: `0 24px 48px ${shadow}`, borderRadius: 26 }}>
        <Image source={CENTER} contentFit="cover" style={{ width: 150, height: 200, borderRadius: 26 }} />
      </View>
      <View
        style={{
          position: 'absolute',
          left: 118,
          top: 200,
          width: 108,
          height: 108,
          borderRadius: 32,
          backgroundColor: badgeColor,
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 20px 40px rgba(10,10,12,0.3)',
        }}
      >
        <Icon name={badge} size={46} color="#FFFFFF" strokeWidth={1.6} />
      </View>
    </View>
  );
}
