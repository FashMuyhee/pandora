import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton } from '@/components/ui/BackButton';
import { RoundButton } from '@/components/ui/RoundButton';
import { useTheme } from '@/theme';

import { CollapsedTitle } from './CollapsedTitle';

type AnimatedViewStyle = StyleProp<AnimatedStyle<StyleProp<ViewStyle>>>;

/** Props for `FolderTopBar`. */
export interface FolderTopBarProps {
  /** Root folders have no back button. */
  showBack: boolean;
  /** Folder name for the collapsed title. */
  title: string;
  /** Summary line for the collapsed title. */
  subtitle: string;
  /** Collapsed title fade/rise (from `useCollapsingHeader`). */
  titleStyle: AnimatedViewStyle;
  /** Bottom hairline that appears once content scrolls under the bar. */
  dividerStyle: AnimatedViewStyle;
  onSearch: () => void;
  onViewOptions: () => void;
  onMore: () => void;
}

/**
 * Folder screen top bar: back on the left, a collapsed title that appears on scroll, and
 * search, view options and more on the right.
 */
export function FolderTopBar({ showBack, title, subtitle, titleStyle, dividerStyle, onSearch, onViewOptions, onMore }: FolderTopBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: insets.top + 16, height: insets.top + 64 }]}>
      {showBack ? <BackButton /> : <View style={styles.spacer} />}
      <CollapsedTitle title={title} subtitle={subtitle} style={titleStyle} />
      <View style={styles.actions}>
        <RoundButton icon="search" label="Search in folder" onPress={onSearch} />
        <RoundButton icon="viewOptions" label="View options" onPress={onViewOptions} />
        <RoundButton icon="more" label="Folder details and actions" onPress={onMore} strokeWidth={2.6} />
      </View>
      <Animated.View pointerEvents="none" style={[styles.divider, { backgroundColor: theme.colors.separator }, dividerStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { paddingLeft: 8, paddingRight: 12, flexDirection: 'row', alignItems: 'center', gap: 2 },
  spacer: { width: 12 },
  actions: { flexDirection: 'row', gap: 6 },
  divider: { position: 'absolute', left: 0, right: 0, bottom: 0, height: StyleSheet.hairlineWidth },
});
