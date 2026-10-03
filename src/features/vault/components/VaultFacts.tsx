import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { VAULT_FACTS } from '../constants';

/** The three promises under the setup keypad. */
export function VaultFacts() {
  const theme = useTheme();
  return (
    <View style={styles.list}>
      {VAULT_FACTS.map((f) => (
        <View key={f.text} style={styles.row}>
          <Icon name={f.icon} size={16} color={theme.colors.textTertiary} />
          <Text variant="caption" tone="secondary" style={styles.text}>
            {f.text}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 10 },
  row: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  text: { flex: 1, lineHeight: 17 },
});
