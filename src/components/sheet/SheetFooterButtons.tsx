import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';

/** Props for `SheetFooterButtons`. */
export interface SheetFooterButtonsProps {
  onCancel: () => void;
  /** Secondary button label (default "Cancel"). */
  cancelLabel?: string;
  /** The primary action (a `Button` or `PhaseButton`). */
  children: ReactNode;
}

/** Cancel plus a twice-as-wide primary action, at the bottom of form sheets. */
export function SheetFooterButtons({ onCancel, cancelLabel = 'Cancel', children }: SheetFooterButtonsProps) {
  return (
    <View style={styles.row}>
      <View style={styles.cancel}>
        <Button label={cancelLabel} variant="secondary" onPress={onCancel} />
      </View>
      <View style={styles.primary}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  cancel: { flex: 1 },
  primary: { flex: 2 },
});
