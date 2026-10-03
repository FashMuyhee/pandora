import type { ReactNode } from 'react';
import { StyleSheet, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';

import { Text } from '@/components/ui/Text';

import { AutoLockChip } from './AutoLockChip';

type AnimatedViewStyle = StyleProp<AnimatedStyle<StyleProp<ViewStyle>>>;

/** Props for `VaultHeader`. */
export interface VaultHeaderProps {
  /** "38 files · 412 MB". */
  summary: string;
  titleStyle: AnimatedViewStyle;
  onTitleLayout: (e: LayoutChangeEvent) => void;
  /** The filter chips (pinned under the bar once scrolled). */
  children: ReactNode;
}

/** Breadcrumb, large title, auto-lock and size line, then the chips. */
export function VaultHeader({ summary, titleStyle, onTitleLayout, children }: VaultHeaderProps) {
  return (
    <View>
      <Animated.View onLayout={onTitleLayout} style={[styles.titles, titleStyle]}>
        <Text variant="subhead" tone="tertiary">
          Tools / Vault
        </Text>
        <Text variant="largeTitle" accessibilityRole="header" style={styles.title}>
          Vault
        </Text>
        <View style={styles.meta}>
          <AutoLockChip />
          <Text variant="mono" tone="secondary">
            {summary}
          </Text>
        </View>
      </Animated.View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  titles: { paddingHorizontal: 8, paddingTop: 10, paddingBottom: 6, transformOrigin: 'left center' },
  title: { marginTop: 4 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
});
