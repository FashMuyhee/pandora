import type { ReactNode } from 'react';
import { StyleSheet, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';

import { Text } from '@/components/ui/Text';

import type { Crumb } from '../types';
import { Breadcrumbs } from './Breadcrumbs';

/** Props for `FolderHeader`. */
export interface FolderHeaderProps {
  crumbs: Crumb[];
  folderName: string;
  /** "24 items · 1.2 GB" */
  summary: string;
  onNavigate: (path: string) => void;
  /** Scroll-linked fade/shrink of the large title (from `useCollapsingHeader`). */
  titleStyle?: StyleProp<AnimatedStyle<StyleProp<ViewStyle>>>;
  /** Reports where the large title ends, so the top bar knows when to take over. */
  onTitleLayout?: (e: LayoutChangeEvent) => void;
  /** Filter bar, when the folder has entries to filter. */
  children?: ReactNode;
}

/** List header: breadcrumbs, large folder title with summary (collapses on scroll), filter bar. */
export function FolderHeader({ crumbs, folderName, summary, onNavigate, titleStyle, onTitleLayout, children }: FolderHeaderProps) {
  return (
    <View>
      <View style={styles.titles}>
        <Breadcrumbs crumbs={crumbs} current={folderName} onNavigate={onNavigate} />
        <Animated.View onLayout={onTitleLayout} style={[styles.titleBlock, titleStyle]}>
          <Text variant="largeTitle" accessibilityRole="header" numberOfLines={2}>
            {folderName}
          </Text>
          <Text variant="subhead" tone="secondary" tabular style={styles.summary}>
            {summary}
          </Text>
        </Animated.View>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  titles: { paddingTop: 10 },
  // Scale from the left edge so the title shrinks toward where the compact title appears.
  titleBlock: { marginTop: 4, transformOrigin: 'left center' },
  summary: { marginTop: 2 },
});
