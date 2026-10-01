import { TrueSheet, type TrueSheetProps } from '@lodev09/react-native-true-sheet';
import type { ReactNode, Ref } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

export interface SheetProps extends Omit<TrueSheetProps, 'backgroundColor' | 'cornerRadius' | 'grabberOptions'> {
  ref?: Ref<TrueSheet>;
  children: ReactNode;
}

/**
 * Native bottom sheet (Android BottomSheetDialog via TrueSheet), styled per the Actions
 * artboard: sheet surface, 32 px corners, 36×4 grabber. Never a JS-driven sheet.
 *
 * Present/dismiss with the ref (`ref.current?.present()`) or by `name` via
 * `TrueSheet.present(name)`.
 */
export function Sheet({ ref, children, detents = ['auto'], grabber = true, style, ...rest }: SheetProps) {
  const theme = useTheme();
  // Edge-to-edge: keep the last control clear of the gesture bar.
  const { bottom } = useSafeAreaInsets();
  return (
    <TrueSheet
      ref={ref}
      detents={detents}
      backgroundColor={theme.colors.sheet}
      cornerRadius={theme.radius.sheet}
      grabber={grabber}
      grabberOptions={{ width: 36, height: 4, cornerRadius: 2, color: theme.colors.grabber, topMargin: 10 }}
      elevation={theme.scheme === 'amoled' ? 0 : 8}
      style={[{ paddingHorizontal: theme.space.lg, paddingTop: 28, paddingBottom: 18 + bottom }, style]}
      {...rest}
    >
      {children}
    </TrueSheet>
  );
}

export { TrueSheet };
