import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `SecurityHero`. */
export interface SecurityHeroProps {
  appLock: boolean;
  blockScreenshots: boolean;
  /** "vault locked", "vault open" or "no vault". */
  vaultState: string;
}

/** Status card at the top of Security: Protected, or Less protected with what's off. */
export function SecurityHero({ appLock, blockScreenshots, vaultState }: SecurityHeroProps) {
  const theme = useTheme();
  const strong = appLock && blockScreenshots;
  const fg = strong ? theme.colors.success : theme.colors.warning;
  return (
    <View style={[styles.card, { backgroundColor: strong ? theme.colors.successSoft : theme.colors.surface, borderColor: theme.colors.border }]}>
      <View style={[styles.well, { borderColor: fg }]}>
        <Icon name="shield" size={22} color={fg} />
      </View>
      <View style={styles.text}>
        <Text variant="headline" color={fg}>
          {strong ? 'Protected' : 'Less protected'}
        </Text>
        <Text variant="caption" tone="secondary">
          {appLock ? 'App lock on' : 'App lock off'} · {blockScreenshots ? 'no screenshots' : 'screenshots on'} · {vaultState}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 22, borderWidth: 1 },
  well: { width: 44, height: 44, borderRadius: 14, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
});
