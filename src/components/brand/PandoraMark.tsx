import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';

import { useLiftedStackMotion } from '@/lib/useLiftedStackMotion';
import { useTheme } from '@/theme';
import { brand } from '@/theme/brand';

import { StackPlate } from './StackPlate';

/** Top-face centres of the bottom, middle and lifted top plate (matches the app icon). */
const PLATE_CY = [69, 58, 37] as const;

/** Props for `PandoraMark`. */
export interface PandoraMarkProps {
  /** Edge of the icon tile in px. */
  size: number;
  /** Plates drop in and the top one floats (still under Reduced motion). */
  animated?: boolean;
  /** Extra tile style (margins, shadow). */
  style?: StyleProp<ViewStyle>;
}

/** The Lifted Stack app icon as a live tile, optionally animated. */
export function PandoraMark({ size, animated = false, style }: PandoraMarkProps) {
  const theme = useTheme();
  const motion = useLiftedStackMotion(size / 108, !animated || theme.reduceMotion);
  const layers = [
    { cy: PLATE_CY[0], faces: brand.plates[0], style: motion.bottom },
    { cy: PLATE_CY[1], faces: brand.plates[1], style: motion.middle },
    { cy: PLATE_CY[2], faces: brand.plates[2], style: motion.top },
  ];

  return (
    <View aria-hidden style={[{ width: size, height: size, borderRadius: size * 0.28 }, styles.tile, style]}>
      <LinearGradient colors={[brand.groundTop, brand.groundBottom]} style={StyleSheet.absoluteFill} />
      {layers.map((layer, i) => (
        <View key={i} style={StyleSheet.absoluteFill}>
          {i === 2 && (
            <Animated.View style={[StyleSheet.absoluteFill, motion.glow]}>
              <Svg width={size} height={size} viewBox="0 0 108 108">
                <Defs>
                  <RadialGradient id="pandora-glow">
                    <Stop offset="0" stopColor={brand.mint} stopOpacity={0.55} />
                    <Stop offset="1" stopColor={brand.mint} stopOpacity={0} />
                  </RadialGradient>
                </Defs>
                <Ellipse cx={54} cy={50} rx={24} ry={8} fill="url(#pandora-glow)" />
              </Svg>
            </Animated.View>
          )}
          <Animated.View style={[StyleSheet.absoluteFill, layer.style]}>
            <StackPlate size={size} cy={layer.cy} faces={layer.faces} />
          </Animated.View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { overflow: 'hidden' },
});
