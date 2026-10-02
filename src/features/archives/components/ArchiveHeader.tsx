import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `ArchiveHeader`. */
export interface ArchiveHeaderProps {
  /** Archive file name (the first crumb). */
  archiveName: string;
  /** Folders inside the archive, outermost first. */
  crumbs: { name: string; path: string }[];
  onCrumb: (path: string) => void;
  title: string;
  summary: string;
  /** Scroll-linked fade/shrink of the large title (from `useCollapsingHeader`). */
  titleStyle?: StyleProp<AnimatedStyle<StyleProp<ViewStyle>>>;
  /** Reports where the large title ends, so the top bar knows when to take over. */
  onTitleLayout?: (e: LayoutChangeEvent) => void;
  /** The chip row under the title. */
  children?: ReactNode;
}

/** Path, large title (collapses into the top bar on scroll) and totals, then the chip row. */
export function ArchiveHeader({ archiveName, crumbs, onCrumb, title, summary, titleStyle, onTitleLayout, children }: ArchiveHeaderProps) {
  const theme = useTheme();
  return (
    <View style={styles.root}>
      <Animated.View onLayout={onTitleLayout} style={[styles.titleBlock, titleStyle]}>
      <View accessibilityRole="toolbar" accessibilityLabel="Path" style={styles.crumbs}>
        <Icon name="archive" size={14} color={theme.colors.textTertiary} strokeWidth={2} />
        <Pressable onPress={() => onCrumb('')} hitSlop={8}>
          <Text variant="subhead" tone={crumbs.length ? 'tertiary' : 'secondary'} numberOfLines={1}>
            {archiveName}
          </Text>
        </Pressable>
        {crumbs.map((c, i) => (
          <Pressable key={c.path} onPress={() => onCrumb(c.path)} hitSlop={8} style={styles.crumb}>
            <Text variant="subhead" tone="tertiary">
              /
            </Text>
            <Text variant="subhead" tone={i === crumbs.length - 1 ? 'secondary' : 'tertiary'} numberOfLines={1}>
              {c.name}
            </Text>
          </Pressable>
        ))}
      </View>
      <Text variant="largeTitle" accessibilityRole="header" numberOfLines={2}>
        {title}
      </Text>
      {summary ? (
        <Text variant="mono" tone="secondary">
          {summary}
        </Text>
      ) : null}
      </Animated.View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { paddingTop: 10, paddingHorizontal: 8 },
  crumbs: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  crumb: { flexDirection: 'row', gap: 6, maxWidth: 160 },
  // Scale from the left edge so the title shrinks toward where the compact title appears.
  titleBlock: { gap: 4, transformOrigin: 'left center' },
});
