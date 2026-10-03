import { StyleSheet, View } from 'react-native';

import { Text } from './Text';

/** Short lines with bullets (What's new, Privacy). */
export function BulletList({ items }: { items: string[] }) {
  return (
    <View style={styles.list}>
      {items.map((item) => (
        <View key={item} style={styles.row}>
          <Text variant="subhead" tone="tertiary">
            •
          </Text>
          <Text variant="subhead" tone="secondary" style={styles.text}>
            {item}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 6 },
  row: { flexDirection: 'row', gap: 8 },
  text: { flex: 1, lineHeight: 19 },
});
