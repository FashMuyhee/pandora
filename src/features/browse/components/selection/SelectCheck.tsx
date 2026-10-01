import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

import { Icon } from '@/components/ui/Icon';
import { useTheme } from '@/theme';

/** Props for `SelectCheck`. */
export interface SelectCheckProps {
  selected: boolean;
  /** overlay: white ring for use on thumbnails · plain: grey ring on the page. */
  variant?: 'overlay' | 'plain';
  /** Positioning from the parent. */
  style?: StyleProp<ViewStyle>;
}

const SIZE = 24;

/** 24 px selection circle: an empty ring, or an accent disc with a check that springs in. */
export function SelectCheck({ selected, variant = 'plain', style }: SelectCheckProps) {
  const theme = useTheme();
  const pop = useAnimatedStyle(() => {
    const scale = selected ? 1.08 : 1;
    return { transform: [{ scale: theme.reduceMotion ? scale : withSpring(scale, theme.springs.bouncy) }] };
  }, [selected, theme.reduceMotion]);
  const ring = selected ? theme.colors.accent : variant === 'overlay' ? 'rgba(245,245,247,0.85)' : theme.colors.textTertiary;
  const fill = selected ? theme.colors.accent : variant === 'overlay' ? 'rgba(10,10,12,0.25)' : 'transparent';
  return (
    <Animated.View pointerEvents="none" style={[styles.circle, { borderColor: ring, backgroundColor: fill }, pop, style]}>
      {selected && <Icon name="check" size={14} color={theme.colors.onPrimary} strokeWidth={3.2} />}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  circle: { width: SIZE, height: SIZE, borderRadius: SIZE / 2, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
