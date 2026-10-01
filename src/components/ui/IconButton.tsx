import { Pressable, type PressableProps } from 'react-native';

import { useTheme } from '@/theme';

import { Icon, type IconName } from './Icon';

/** Props for `IconButton`. */
export interface IconButtonProps extends Omit<PressableProps, 'children'> {
  icon: IconName;
  /** Required: icon-only buttons need a spoken label. */
  accessibilityLabel: string;
}

/** 44 px round button on a raised surface (Home header search / settings). */
export function IconButton({ icon, style, ...rest }: IconButtonProps) {
  const theme = useTheme();
  const d = theme.size.touch;
  return (
    <Pressable
      accessibilityRole="button"
      {...rest}
      style={(state) => [
        {
          width: d,
          height: d,
          borderRadius: d / 2,
          backgroundColor: theme.colors.control,
          borderWidth: 1,
          borderColor: theme.colors.border,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: state.pressed ? 0.7 : 1,
        },
        typeof style === 'function' ? style(state) : style,
      ]}
    >
      <Icon name={icon} size={theme.size.icon} color={theme.colors.text} />
    </Pressable>
  );
}
