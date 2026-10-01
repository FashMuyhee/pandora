import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton } from '@/components/ui/BackButton';
import { Text } from '@/components/ui/Text';

/** Props for `ScreenTitle`. */
export interface ScreenTitleProps {
  /** Breadcrumb above the title, e.g. "Tools". */
  crumb: string;
  title: string;
  /** Line under the title (live-updating). */
  summary: string;
  /** Overrides the summary colour (e.g. red when a job failed). */
  summaryColor?: string;
  /** Pills at the top-right. */
  right?: ReactNode;
}

/** Back button (with optional pills), then breadcrumb, large title and a live summary line. */
export function ScreenTitle({ crumb, title, summary, summaryColor, right }: ScreenTitleProps) {
  const insets = useSafeAreaInsets();
  return (
    <View>
      <View collapsable={false} style={[styles.bar, { paddingTop: insets.top + 16, height: insets.top + 64 }]}>
        <BackButton />
        {right}
      </View>
      <View style={styles.titles}>
        <Text variant="subhead" tone="tertiary">
          {crumb}
        </Text>
        <Text variant="largeTitle" accessibilityRole="header" numberOfLines={2} style={styles.title}>
          {title}
        </Text>
        <Text variant="subhead" tone="secondary" color={summaryColor} tabular accessibilityLiveRegion="polite">
          {summary}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingRight: 8 },
  titles: { paddingHorizontal: 20, paddingTop: 10 },
  title: { marginTop: 4, marginBottom: 2 },
});
