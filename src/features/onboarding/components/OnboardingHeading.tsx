import { Text } from '@/components/ui/Text';

/** Props for `OnboardingHeading`. */
export interface OnboardingHeadingProps {
  title: string;
  body: string;
  /** Space above the title in px. */
  marginTop?: number;
}

/** Large step title with a supporting paragraph. */
export function OnboardingHeading({ title, body, marginTop = 24 }: OnboardingHeadingProps) {
  return (
    <>
      <Text variant="largeTitle" style={{ fontSize: 32, lineHeight: 36, marginTop }} accessibilityRole="header">
        {title}
      </Text>
      <Text variant="bodyRegular" tone="secondary" style={{ fontSize: 16, lineHeight: 24, marginTop: 12 }}>
        {body}
      </Text>
    </>
  );
}
