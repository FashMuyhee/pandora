import { Text } from './Text';

/** Props for `SectionLabel`. */
export interface SectionLabelProps {
  children: string;
  /**
   * inset: the Settings style, indented and spaced from the group below.
   * plain: flush label for sheets, where the parent controls spacing.
   */
  variant?: 'inset' | 'plain';
}

/** Small grey section label ("Sort by", "General"), announced as a header. */
export function SectionLabel({ children, variant = 'inset' }: SectionLabelProps) {
  return (
    <Text
      variant="callout"
      tone={variant === 'inset' ? 'tertiary' : 'secondary'}
      accessibilityRole="header"
      style={variant === 'inset' ? { marginHorizontal: 4, marginBottom: 8 } : undefined}
    >
      {children}
    </Text>
  );
}
