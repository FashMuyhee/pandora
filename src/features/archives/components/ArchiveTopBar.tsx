import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton } from '@/components/ui/BackButton';
import { Icon } from '@/components/ui/Icon';
import { CollapsedTitle } from '@/features/browse/components/CollapsedTitle';
import { useTheme } from '@/theme';

type AnimatedViewStyle = StyleProp<AnimatedStyle<StyleProp<ViewStyle>>>;

/** Props for `ArchiveTopBar`. */
export interface ArchiveTopBarProps {
  /** Walks up a folder inside the archive, or leaves it at the top. */
  onBack: () => void;
  title: string;
  subtitle: string;
  /** Compact title fade/rise and bottom hairline (from `useCollapsingHeader`). */
  titleStyle: AnimatedViewStyle;
  dividerStyle: AnimatedViewStyle;
  allSelected: boolean;
  /** Hidden while the archive is locked or empty. */
  onToggleAll?: () => void;
}

/** Fixed top bar of the archive browser: back, compact title once scrolled, select all. */
export function ArchiveTopBar({ onBack, title, subtitle, titleStyle, dividerStyle, allSelected, onToggleAll }: ArchiveTopBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: insets.top + 16, height: insets.top + 64 }]}>
      <BackButton onPress={onBack} />
      <CollapsedTitle title={title} subtitle={subtitle} style={titleStyle} />
      {onToggleAll ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={allSelected ? 'Clear selection' : 'Select all'}
          onPress={onToggleAll}
          style={[styles.button, { backgroundColor: allSelected ? theme.colors.primary : theme.colors.control }]}
        >
          <Icon name="folderCheck" size={20} color={allSelected ? theme.colors.onPrimary : theme.colors.text} />
        </Pressable>
      ) : (
        <View style={styles.button} />
      )}
      <Animated.View pointerEvents="none" style={[styles.divider, { backgroundColor: theme.colors.separator }, dividerStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { paddingLeft: 8, paddingRight: 12, flexDirection: 'row', alignItems: 'center', gap: 2 },
  button: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  divider: { position: 'absolute', left: 0, right: 0, bottom: 0, height: StyleSheet.hairlineWidth },
});
