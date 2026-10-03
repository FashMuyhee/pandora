import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `VaultEmptyState`. */
export interface VaultEmptyStateProps {
  /** A filter is on (nothing of that kind), rather than an empty vault. */
  filtered: boolean;
  onImport: () => void;
}

/** Empty vault (or empty filter): what the vault is for and an Import button. */
export function VaultEmptyState({ filtered, onImport }: VaultEmptyStateProps) {
  const theme = useTheme();
  if (filtered) {
    return (
      <Text variant="callout" tone="tertiary" style={styles.filtered}>
        Nothing of this kind in the vault
      </Text>
    );
  }
  return (
    <View style={styles.root}>
      <IconWell icon="vault" size={64} radius={20} background={theme.colors.surface} color={theme.colors.textSecondary} />
      <Text variant="headline">Nothing here yet</Text>
      <Text variant="subhead" tone="secondary" style={styles.body}>
        Files you add are encrypted on this phone and removed from where they were. Use Import, or “Move to Vault” on any file.
      </Text>
      <View style={styles.button}>
        <Button label="Import files" variant="secondary" icon="plus" height={48} onPress={onImport} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', gap: 10, paddingTop: 48, paddingHorizontal: 24 },
  body: { textAlign: 'center', lineHeight: 19 },
  button: { alignSelf: 'stretch', marginTop: 12 },
  filtered: { paddingHorizontal: 8, paddingTop: 24 },
});
