import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

import { Icon } from '@/components/ui/Icon';
import { springs, useTheme } from '@/theme';

/** Props for `AudioArt`. */
export interface AudioArtProps {
  /** Cover JPEG path; a note icon is drawn without one. */
  artPath?: string;
  size: number;
  /** Shrinks a little while paused (AudioPlayer artboard). */
  playing: boolean;
  radius?: number;
}

/** Album art: the embedded cover, or a tinted note. Breathes with play / pause. */
export function AudioArt({ artPath, size, playing, radius = 28 }: AudioArtProps) {
  const theme = useTheme();
  const tone = theme.colors.kinds.audio;
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: theme.reduceMotion ? 1 : withSpring(playing ? 1 : 0.9, springs.gentle) }],
  }));
  return (
    <Animated.View style={[{ width: size, height: size, borderRadius: radius, backgroundColor: tone.bg }, styles.box, style]}>
      {artPath ? (
        <Image source={{ uri: `file://${artPath}` }} recyclingKey={artPath} contentFit="cover" transition={150} style={StyleSheet.absoluteFill} />
      ) : (
        <View style={styles.icon}>
          <Icon name="audio" size={size * 0.32} color={tone.fg} strokeWidth={1.4} />
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  box: { overflow: 'hidden' },
  icon: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
