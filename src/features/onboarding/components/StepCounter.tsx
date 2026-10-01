import { Text } from '@/components/ui/Text';

import { STEP_COUNT } from '../constants';

/** "1 / 3" step counter in Geist Mono. */
export function StepCounter({ step }: { step: 1 | 2 | 3 }) {
  return (
    <Text variant="mono" tone="tertiary" accessibilityLabel={`Step ${step} of ${STEP_COUNT}`}>
      {step} / {STEP_COUNT}
    </Text>
  );
}
