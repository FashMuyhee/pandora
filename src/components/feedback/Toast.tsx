import { StyleSheet } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FEEDBACK_MAX_FONT_SCALE } from '@/components/feedback/fontScale';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `Toast`. */
export interface ToastProps {
  /** Text to show; nothing renders while null. */
  message: string | null;
}

/** Floating success pill above the dock (Rename artboard status toast); announced politely. */
export function Toast({ message }: ToastProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  if (!message) return null;
  return (
    <Animated.View
      key={message}
      entering={theme.reduceMotion ? undefined : FadeInDown.duration(220)}
      exiting={theme.reduceMotion ? undefined : FadeOutDown.duration(180)}
      pointerEvents="none"
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[
        styles.toast,
        {
          bottom: insets.bottom + theme.size.dockBottom + theme.size.dockHeight + 12,
          backgroundColor: theme.colors.sheet,
          borderColor: theme.colors.dock.border,
          boxShadow: theme.scheme === 'amoled' ? undefined : theme.isDark ? '0 16px 40px rgba(0,0,0,0.6)' : '0 10px 28px rgba(10,10,12,0.12)',
        },
      ]}
    >
      <Icon name="check" size={18} color={theme.colors.success} strokeWidth={2.2} />
      <Text variant="callout" numberOfLines={2} maxFontSizeMultiplier={FEEDBACK_MAX_FONT_SCALE} style={styles.text}>
        {message}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: 20,
    right: 20,
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 26,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  text: { flex: 1 },
});
