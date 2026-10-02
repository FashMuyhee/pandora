import { Pressable, StyleSheet } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { useTheme } from '@/theme';

/** Props for `FavouriteButton`. */
export interface FavouriteButtonProps {
  /** The file is a favourite: filled accent heart on an accent-tinted well. */
  favourite: boolean;
  onToggle: () => void;
}

/** 44 px round heart toggle beside a track title (AudioPlayer artboard). */
export function FavouriteButton({ favourite, onToggle }: FavouriteButtonProps) {
  const theme = useTheme();
  const ink = favourite ? theme.colors.accent : theme.colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Favourite"
      accessibilityState={{ selected: favourite }}
      onPress={onToggle}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: favourite ? theme.colors.accentSoft : pressed ? theme.colors.pressed : theme.colors.control },
      ]}
    >
      <Icon name="heart" size={20} color={ink} fill={favourite ? ink : undefined} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
