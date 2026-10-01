import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';

import { WELCOME_TILES } from '../constants';

const TILE_WIDTH = 118;
const COLLAGE_HEIGHT = 450;
const FADE_HEIGHT = 250;

/**
 * Photo collage at the top of the Welcome screen, fading into the ground colour.
 *
 * @param scale - Screen width / design canvas width.
 */
export function WelcomeCollage({ scale }: { scale: number }) {
  const ground = useTheme().colors.ground;
  return (
    <View aria-hidden style={[styles.root, { height: COLLAGE_HEIGHT * scale }]}>
      {WELCOME_TILES.map((t, i) => (
        <Image
          key={i}
          source={t.src}
          contentFit="cover"
          style={[styles.tile, { left: t.x * scale, top: t.y * scale, width: TILE_WIDTH * scale, height: t.h * scale }]}
        />
      ))}
      <LinearGradient
        colors={[`${ground}00`, `${ground}D9`, ground]}
        locations={[0, 0.55, 1]}
        style={[styles.fade, { height: FADE_HEIGHT * scale }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { position: 'absolute', left: 0, top: 0, right: 0, overflow: 'hidden' },
  tile: { position: 'absolute', borderRadius: 22 },
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0 },
});
