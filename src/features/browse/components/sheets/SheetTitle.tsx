import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';

/** Props for `SheetTitle`. */
export interface SheetTitleProps {
  title: string;
  /** Line under the title, e.g. "In Internal / Download". */
  subtitle: string;
}

/** Title block at the top of a form sheet. */
export function SheetTitle({ title, subtitle }: SheetTitleProps) {
  return (
    <View style={styles.root}>
      <Text variant="title" style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      <Text variant="bodyRegular" tone="secondary" style={styles.subtitle}>
        {subtitle}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 4 },
  title: { fontSize: 22, letterSpacing: -0.5 },
  subtitle: { fontSize: 14 },
});
