import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton } from '@/components/ui/BackButton';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { CollapsedTitle } from '@/features/browse/components/CollapsedTitle';
import { useTheme } from '@/theme';

type AnimatedViewStyle = StyleProp<AnimatedStyle<StyleProp<ViewStyle>>>;

/** Props for `VaultTopBar`. */
export interface VaultTopBarProps {
  /** "38 files · 412 MB" for the compact title. */
  subtitle: string;
  onImport: () => void;
  onLock: () => void;
  /** An import or export is running (Import is paused). */
  busy: boolean;
  titleStyle: AnimatedViewStyle;
  dividerStyle: AnimatedViewStyle;
}

/** Fixed top bar of the vault: back, compact title once scrolled, Import and Lock. */
export function VaultTopBar({ subtitle, onImport, onLock, busy, titleStyle, dividerStyle }: VaultTopBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: insets.top + 16, height: insets.top + 64 }]}>
      <BackButton />
      <CollapsedTitle title="Vault" subtitle={subtitle} style={titleStyle} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Import files"
        disabled={busy}
        onPress={onImport}
        style={({ pressed }) => [styles.round, { backgroundColor: pressed ? theme.colors.surfaceRaised : theme.colors.control, opacity: busy ? 0.4 : 1 }]}
      >
        <Icon name="plus" size={20} color={theme.colors.text} />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={onLock}
        style={({ pressed }) => [styles.pill, { backgroundColor: pressed ? theme.colors.surfaceRaised : theme.colors.control }]}
      >
        <Icon name="lock" size={15} color={theme.colors.text} strokeWidth={2} />
        <Text variant="callout" style={{ fontFamily: theme.type.label.fontFamily }}>
          Lock
        </Text>
      </Pressable>
      <Animated.View pointerEvents="none" style={[styles.divider, { backgroundColor: theme.colors.separator }, dividerStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 8, paddingRight: 12 },
  round: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  pill: { height: 36, paddingHorizontal: 14, borderRadius: 18, flexDirection: 'row', alignItems: 'center', gap: 6 },
  divider: { position: 'absolute', left: 0, right: 0, bottom: 0, height: StyleSheet.hairlineWidth },
});
