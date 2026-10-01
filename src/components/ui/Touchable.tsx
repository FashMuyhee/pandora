import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme';

/** Props for `Touchable`: any Pressable prop, with a static style and plain children. */
export interface TouchableProps extends Omit<PressableProps, 'style' | 'children'> {
  /** Static style; its `borderRadius` is reused for the pressed overlay. */
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

/**
 * Pressable that draws the theme's pressed overlay on top of its content. Use it for rows,
 * tiles and cards, where changing the background colour would fight the content.
 */
export function Touchable({ style, children, ...rest }: TouchableProps) {
  const theme = useTheme();
  return (
    <Pressable {...rest} style={style}>
      {({ pressed }) => (
        <>
          {children}
          {pressed && (
            <View
              pointerEvents="none"
              style={[
                StyleSheet.absoluteFill,
                { backgroundColor: theme.colors.pressed, borderRadius: StyleSheet.flatten(style)?.borderRadius ?? 0 },
              ]}
            />
          )}
        </>
      )}
    </Pressable>
  );
}
