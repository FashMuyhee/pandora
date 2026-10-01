import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';

import { finishOnboarding } from '../onboarding';
import { StepCounter } from './StepCounter';

/** Step counter on the left, "Skip" (finishes onboarding) on the right. */
export function OnboardingTopBar({ step }: { step: 1 | 2 | 3 }) {
  return (
    <View style={styles.row}>
      <StepCounter step={step} />
      <Button label="Skip" variant="plain" height={36} onPress={finishOnboarding} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 36 },
});
