import { Text } from '@/components/ui/Text';

/** Props for `SectionHeader`. */
export interface SectionHeaderProps {
  title: string;
  /** Horizontal inset in px, to line up with the title above the grid. */
  inset?: number;
}

/** Group heading inside a folder list ("Today", "Images", "Large · over 100 MB"). */
export function SectionHeader({ title, inset = 0 }: SectionHeaderProps) {
  return (
    <Text variant="callout" tone="tertiary" accessibilityRole="header" style={{ paddingTop: 18, paddingBottom: 6, paddingHorizontal: inset }}>
      {title}
    </Text>
  );
}
