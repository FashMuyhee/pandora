import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useDockHidden } from '@/components/dock/DockVisibility';
import { Icon } from '@/components/ui/Icon';
import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { useMiniPlayer } from '../../hooks/useMiniPlayer';

/** Now-playing bar above the dock, while music plays after the player screen closed. */
export function MiniPlayer() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const m = useMiniPlayer();
  const dockHidden = useDockHidden();
  if (!m.active || dockHidden) return null;
  const tone = theme.colors.kinds.audio;
  return (
    <Animated.View
      entering={theme.reduceMotion ? undefined : FadeInDown.duration(220)}
      exiting={theme.reduceMotion ? undefined : FadeOutDown.duration(180)}
      style={[
        styles.bar,
        {
          bottom: insets.bottom + theme.size.dockBottom + theme.size.dockHeight + 10,
          backgroundColor: theme.colors.sheet,
          borderColor: theme.colors.dock.border,
          boxShadow: theme.scheme === 'amoled' ? undefined : theme.isDark ? '0 12px 32px rgba(0,0,0,0.55)' : '0 8px 24px rgba(10,10,12,0.12)',
        },
      ]}
    >
      <Pressable accessibilityRole="button" accessibilityLabel={`Now playing: ${m.title}. Open player`} onPress={m.open} style={styles.main}>
        {m.artPath ? (
          <Image source={{ uri: `file://${m.artPath}` }} style={styles.art} contentFit="cover" />
        ) : (
          <IconWell icon="audio" size={40} radius={10} background={tone.bg} color={tone.fg} iconSize={18} />
        )}
        <View style={styles.text}>
          <Text variant="body" numberOfLines={1}>
            {m.title}
          </Text>
          <Text variant="caption" tone="tertiary" numberOfLines={1}>
            {m.byline}
          </Text>
        </View>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={m.playing ? 'Pause' : 'Play'} onPress={m.togglePlay} hitSlop={6} style={styles.button}>
        <Icon name={m.playing ? 'pause' : 'play'} size={20} color={theme.colors.text} />
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Next track" onPress={m.next} hitSlop={6} style={styles.button}>
        <Icon name="skipNext" size={20} color={theme.colors.text} />
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Stop and close" onPress={m.close} hitSlop={6} style={styles.button}>
        <Icon name="close" size={18} color={theme.colors.textSecondary} />
      </Pressable>
      <View style={[styles.track, { backgroundColor: theme.colors.border }]}>
        <View style={[styles.fill, { width: `${Math.round(m.progress * 100)}%`, backgroundColor: theme.colors.accent }]} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', left: 16, right: 16, height: 60, borderRadius: 20, borderWidth: 1, flexDirection: 'row', alignItems: 'center', paddingLeft: 10, paddingRight: 6, overflow: 'hidden' },
  main: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 12 },
  art: { width: 40, height: 40, borderRadius: 10 },
  text: { flex: 1, minWidth: 0, gap: 1 },
  button: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  track: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 2 },
  fill: { height: 2 },
});
