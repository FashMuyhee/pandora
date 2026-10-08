import { TrueSheet, type TrueSheetProps } from '@lodev09/react-native-true-sheet';
import { useImperativeHandle, useRef, useState, type ReactNode, type Ref } from 'react';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

import { SHEET_BOTTOM_PAD, SHEET_TOP_PAD, useSheetScrollHeight } from './useSheetScrollHeight';

/** Imperative handle for a `<Sheet>`. */
export interface SheetHandle {
  present: () => void;
  dismiss: () => void;
}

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
 *
 * Content scrolls once it is taller than the screen allows (a capped, nested ScrollView), so
 * long action lists stay reachable. A sheet that lays out its own scroller across a fixed
 * detent passes TrueSheet's `scrollable` instead and gets its children unwrapped.
 */
export function Sheet({ ref, children, detents = ['auto'], grabber = true, scrollable, style, onDidDismiss, ...rest }: SheetProps) {
  const theme = useTheme();
  // Edge-to-edge: keep the last control clear of the gesture bar.
  const { bottom } = useSafeAreaInsets();
  const maxBodyHeight = useSheetScrollHeight();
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
      scrollable={scrollable}
      style={[{ paddingHorizontal: theme.space.lg, paddingTop: SHEET_TOP_PAD, paddingBottom: SHEET_BOTTOM_PAD + bottom }, style]}
      onDidDismiss={(e) => {
        setMounted(false);
        onDidDismiss?.(e);
      }}
      {...rest}
    >
      {scrollable ? (
        children
      ) : (
        // nestedScrollEnabled lets the BottomSheetBehavior hand drags to this list instead of
        // treating every swipe as a sheet drag.
        <ScrollView
          style={{ maxHeight: maxBodyHeight }}
          nestedScrollEnabled
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {children}
        </ScrollView>
      )}
    </TrueSheet>
  );
}
