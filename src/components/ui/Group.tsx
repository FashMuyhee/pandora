import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme';

/** Props for `Group`. */
export interface GroupProps {
  children: ReactNode;
  /** Extra style, e.g. padding for a group that holds controls instead of rows. */
  style?: StyleProp<ViewStyle>;
  /** Draw the hairline border (default true). Sheets use borderless groups. */
  bordered?: boolean;
}

/**
 * Rounded surface that clips its children: the container for grouped rows (Settings sections,
 * sheet toggles, details tables) and for padded cards.
 */
export function Group({ children, style, bordered = true }: GroupProps) {
  const theme = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderWidth: bordered ? 1 : 0,
          borderRadius: bordered ? theme.radius.card : 20,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
