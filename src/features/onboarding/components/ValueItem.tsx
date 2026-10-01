import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';

import { Icon } from '@/components/ui/Icon';
import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import type { WelcomeValue } from '../constants';

/** Props for `ValueItem`. */
export interface ValueItemProps {
  value: WelcomeValue;
  expanded: boolean;
  onToggle: () => void;
}

/** One expandable value proposition: icon, title, subtitle, and a detail line when open. */
export function ValueItem({ value, expanded, onToggle }: ValueItemProps) {
  const theme = useTheme();
  return (
    <Animated.View layout={theme.reduceMotion ? undefined : LinearTransition.springify().damping(30).stiffness(260)}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={onToggle}
        style={[styles.row, { backgroundColor: expanded ? theme.colors.surface : 'transparent' }]}
      >
        <IconWell
          icon={value.icon}
          size={36}
          radius={12}
          iconSize={18}
          background={expanded ? theme.colors.accentSoft : theme.colors.surface}
          color={expanded ? theme.colors.accent : theme.colors.text}
          style={{ borderWidth: 1, borderColor: theme.colors.border }}
        />
        <View style={styles.text}>
          <Text variant="body" style={{ fontFamily: theme.type.label.fontFamily }}>
            {value.title}
          </Text>
          <Text variant="subhead" tone="secondary">
            {value.sub}
          </Text>
          {expanded && (
            <Animated.View entering={theme.reduceMotion ? undefined : FadeIn.duration(220)}>
              <Text variant="caption" tone="tertiary" style={styles.more}>
                {value.more}
              </Text>
            </Animated.View>
          )}
        </View>
        <View style={[styles.chevron, { transform: [{ rotate: expanded ? '180deg' : '0deg' }] }]}>
          <Icon name="chevronDown" size={16} color={theme.colors.textTertiary} strokeWidth={2} />
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', paddingVertical: 6, paddingHorizontal: 8, marginLeft: -8, borderRadius: 16 },
  text: { flex: 1, gap: 1 },
  more: { lineHeight: 17 },
  chevron: { marginTop: 10 },
});
