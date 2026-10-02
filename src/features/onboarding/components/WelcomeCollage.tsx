import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';

import { WELCOME_COLUMNS } from '../constants';
import { CollageColumn } from './CollageColumn';

const COLLAGE_HEIGHT = 450;
const FADE_HEIGHT = 250;

/**
 * Photo collage at the top of the Welcome screen, fading into the ground colour. The outer
 * columns drift in opposite directions (left down, right up).
 *
 * @param scale - Screen width / design canvas width.
 */
export function WelcomeCollage({ scale }: { scale: number }) {
  const ground = useTheme().colors.ground;
  return (
    <View aria-hidden style={[styles.root, { height: COLLAGE_HEIGHT * scale }]}>
      {WELCOME_COLUMNS.map((column) => (
        <CollageColumn key={column.x} column={column} scale={scale} />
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
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0 },
});
