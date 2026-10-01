import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';

/** Props for `SheetHeader`. */
export interface SheetHeaderProps {
  title: string;
  subtitle?: string;
  /** Subtitle in Geist Mono (sizes, dates). */
  monoSubtitle?: boolean;
  /** Visual before the titles (thumbnail). */
  leading?: ReactNode;
  /** Visual after the titles (thumbnail stack). */
  trailing?: ReactNode;
}

/** Title block of a form sheet: optional thumbnail, 22 px title, subtitle. */
export function SheetHeader({ title, subtitle, monoSubtitle, leading, trailing }: SheetHeaderProps) {
  return (
    <View style={styles.row}>
      {leading}
      <View style={styles.text}>
        <Text variant="title" accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant={monoSubtitle ? 'mono' : 'bodyRegular'} tone="secondary" numberOfLines={1} style={monoSubtitle ? undefined : styles.subtitle}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {trailing}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  text: { flex: 1, minWidth: 0, gap: 3 },
  title: { fontSize: 22, letterSpacing: -0.5 },
  subtitle: { fontSize: 14 },
});
