import { router } from 'expo-router';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { FloatingStepBadge } from '@/features/onboarding/components/FloatingStepBadge';
import { ValueList } from '@/features/onboarding/components/ValueList';
import { WelcomeCollage } from '@/features/onboarding/components/WelcomeCollage';
import { Wordmark } from '@/features/onboarding/components/Wordmark';
import { CANVAS_WIDTH } from '@/features/onboarding/constants';
import { useTheme } from '@/theme';

/** Where the text block starts on the design canvas, below the collage. */
const CONTENT_TOP = 352;

/** Welcome (Welcome.dc.html), step 1 of 3. */
export default function WelcomeScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const scale = useWindowDimensions().width / CANVAS_WIDTH;

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.ground }}>
      <WelcomeCollage scale={scale} />
      <FloatingStepBadge step={1} />
      <View style={[styles.content, { marginTop: CONTENT_TOP * scale, paddingBottom: insets.bottom + 28 }]}>
        <Wordmark />
        <Text variant="title" style={styles.tagline}>
          Every file on your phone, calm and in order.
        </Text>
        <ValueList />
        <View style={styles.footer}>
          <Button label="Get started" icon="arrowRight" height={58} onPress={() => router.push('/onboarding/access')} />
          <Text variant="caption" tone="tertiary" style={styles.center}>
            No account. No ads. Your files never leave your phone unless you send them.
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, paddingHorizontal: 24 },
  tagline: { fontSize: 22, lineHeight: 28, letterSpacing: -0.5, marginTop: 16 },
  footer: { marginTop: 'auto', gap: 12 },
  center: { textAlign: 'center' },
});
