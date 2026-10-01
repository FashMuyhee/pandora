import { Text } from '@/components/ui/Text';

/** "1 / 3" step counter in Geist Mono. */
export function StepCounter({ step }: { step: 1 | 2 | 3 }) {
  return (
    <Text variant="mono" tone="tertiary" accessibilityLabel={`Step ${step} of 3`}>
      {step} / 3
    </Text>
  );
}
