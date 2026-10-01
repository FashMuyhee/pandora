import { TrueSheet, type TrueSheetProps } from '@lodev09/react-native-true-sheet';
import { useImperativeHandle, useRef, useState, type ReactNode, type Ref } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

/** Imperative handle for a `<Sheet>`. */
export interface SheetHandle {
  present: () => void;
  dismiss: () => void;
}

/** Props for `Sheet`. */
/** Props for `Sheet`: TrueSheet props minus the ones the design system fixes. */
export interface SheetProps
  extends Omit<TrueSheetProps, 'backgroundColor' | 'cornerRadius' | 'grabberOptions' | 'initialDetentIndex'> {
  ref?: Ref<SheetHandle>;
  children: ReactNode;
}

/**
 * Native bottom sheet (Android BottomSheetDialog via TrueSheet), styled per the Actions
 * artboard: sheet surface, 32 px corners, 36×4 grabber. Never a JS-driven sheet.
 *
 * Lazy: nothing native exists until `ref.current?.present()`, which mounts the sheet already
 * presenting; it unmounts again once dismissed. Screens can declare several sheets without
 * paying for their native views on every push.
 */
export function Sheet({ ref, children, detents = ['auto'], grabber = true, style, onDidDismiss, ...rest }: SheetProps) {
  const theme = useTheme();
  // Edge-to-edge: keep the last control clear of the gesture bar.
  const { bottom } = useSafeAreaInsets();
  const [mounted, setMounted] = useState(false);
  const native = useRef<TrueSheet>(null);

  useImperativeHandle(
    ref,
    () => ({
      present: () => {
        if (mounted) native.current?.present();
        else setMounted(true);
      },
      dismiss: () => {
        native.current?.dismiss();
      },
    }),
    [mounted],
  );

  if (!mounted) return null;
  return (
    <TrueSheet
      ref={native}
      initialDetentIndex={0}
      detents={detents}
      backgroundColor={theme.colors.sheet}
      cornerRadius={theme.radius.sheet}
      grabber={grabber}
      grabberOptions={{ width: 36, height: 4, cornerRadius: 2, color: theme.colors.grabber, topMargin: 10 }}
      elevation={theme.scheme === 'amoled' ? 0 : 8}
      style={[{ paddingHorizontal: theme.space.lg, paddingTop: 28, paddingBottom: 18 + bottom }, style]}
      onDidDismiss={(e) => {
        setMounted(false);
        onDidDismiss?.(e);
      }}
      {...rest}
    >
      {children}
    </TrueSheet>
  );
}
