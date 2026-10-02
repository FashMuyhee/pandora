import { StyleSheet, View } from 'react-native';

import { SIZE_COLORS } from '../constants';

/** Props for `AppSizeBar`. */
export interface AppSizeBarProps {
  app: number;
  data: number;
  cache: number;
}

/** App / data / cache split as a 6 px bar. */
export function AppSizeBar({ app, data, cache }: AppSizeBarProps) {
  return (
    <View aria-hidden style={styles.bar}>
      {app > 0 && <View style={[styles.part, { flexGrow: app, backgroundColor: SIZE_COLORS.app }]} />}
      {data > 0 && <View style={[styles.part, { flexGrow: data, backgroundColor: SIZE_COLORS.data }]} />}
      {cache > 0 && <View style={[styles.part, { flexGrow: cache, backgroundColor: SIZE_COLORS.cache }]} />}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', gap: 3, height: 6 },
  part: { flexBasis: 0, borderRadius: 3 },
});
