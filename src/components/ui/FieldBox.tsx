import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';

/** Props for `FieldBox`. */
export interface FieldBoxProps {
  /** Red ring when the content is invalid. */
  invalid?: boolean;
  /** Input plus any leading/trailing adornments, laid out in a row. */
  children: ReactNode;
}

/** 54 px rounded field shell with the accent focus ring (red when invalid) from the form artboards. */
export function FieldBox({ invalid, children }: FieldBoxProps) {
  const theme = useTheme();
  const ring = invalid ? theme.colors.danger : theme.colors.accent;
  return (
    <View style={[styles.box, { backgroundColor: theme.colors.control, borderColor: ring, boxShadow: `0 0 0 4px ${ring}${invalid ? '29' : '24'}` }]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { height: 54, borderRadius: 16, borderWidth: 1.5, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 12, paddingRight: 8 },
});
