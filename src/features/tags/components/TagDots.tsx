import { StyleSheet, View } from 'react-native';

import { useTagColors } from '../hooks/useTagColors';

/** Up to three overlapping dots for a file's tags; nothing when untagged. */
export function TagDots({ path }: { path: string | undefined }) {
  const colors = useTagColors(path);
  if (colors.length === 0) return null;
  return (
    <View accessibilityLabel={`${colors.length} tag${colors.length === 1 ? '' : 's'}`} style={styles.row}>
      {colors.slice(0, 3).map((c, i) => (
        <View key={`${c}${i}`} style={[styles.dot, { backgroundColor: c, marginLeft: i === 0 ? 0 : -3 }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
