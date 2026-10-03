import { StyleSheet, View } from 'react-native';

import { PandoraMark } from '@/components/brand/PandoraMark';
import { Text } from '@/components/ui/Text';

import { ABOUT_TAGLINE } from '../constants';

/** App mark, name, version and tagline at the top of About. */
export function AboutHeader({ versionLine }: { versionLine: string }) {
  return (
    <View style={styles.root}>
      <PandoraMark size={72} />
      <Text variant="largeTitle" accessibilityRole="header">
        Pandora
      </Text>
      <Text variant="mono" tone="secondary">
        {versionLine}
      </Text>
      <Text variant="subhead" tone="tertiary">
        {ABOUT_TAGLINE}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', gap: 6, paddingTop: 8 },
});
