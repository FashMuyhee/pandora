import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { STEP_COUNT } from '../constants';

/** Step counter in a translucent pill, floating over the Welcome collage. */
export function FloatingStepBadge({ step }: { step: 1 | 2 | 3 }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.anchor, { top: insets.top + 20 }]}>
      <View style={[styles.pill, { backgroundColor: theme.isDark ? 'rgba(10,10,12,0.7)' : 'rgba(255,255,255,0.86)' }]}>
        <Text variant="mono" accessibilityLabel={`Step ${step} of ${STEP_COUNT}`}>
          {step} / {STEP_COUNT}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  anchor: { position: 'absolute', right: 24 },
  pill: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5 },
});
