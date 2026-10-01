import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Group } from '@/components/ui/Group';
import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { useStorageAccess } from '@/features/access/hooks/useStorageAccess';
import { initialUriFor } from '@/features/access/utils/saf';
import { useTheme } from '@/theme';

/** Props for `RestrictedState`. */
export interface RestrictedStateProps {
  /** Path inside Android/data or Android/obb. */
  path: string;
}

/**
 * Android/data and Android/obb (Restricted.dc.html). Shizuku is not wired up yet, so this offers
 * the system folder picker, which some phones still allow.
 */
export function RestrictedState({ path }: RestrictedStateProps) {
  const theme = useTheme();
  const { pickAndAddFolder } = useStorageAccess();
  const which = /\/Android\/obb/.test(path) ? 'obb' : 'data';

  return (
    <View style={styles.root}>
      <Group style={styles.card}>
        <View style={styles.header}>
          <IconWell icon="lock" size={36} radius={12} iconSize={18} background={theme.colors.surfaceRaised} color={theme.colors.text} />
          <Text variant="headline">Restricted by Android</Text>
        </View>
        <Text variant="subhead" tone="secondary" style={styles.body}>
          Android keeps each app&apos;s {which} folder private, even with All files access.
        </Text>
      </Group>

      <Group style={[styles.card, styles.tight]}>
        <Text variant="body" style={{ fontFamily: theme.type.label.fontFamily }}>
          Grant with folder picker
        </Text>
        <Text variant="caption" tone="tertiary">
          One app folder at a time
        </Text>
        <Text variant="subhead" tone="secondary" style={styles.body}>
          Uses the system picker. Works on some phones only; Android 13 and later usually block it.
        </Text>
        <View style={styles.button}>
          <Button label="Try folder picker" variant="secondary" onPress={() => pickAndAddFolder(initialUriFor(`Android/${which}`))} />
        </View>
      </Group>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { paddingTop: 20, gap: 14 },
  card: { padding: 16, gap: 10 },
  tight: { gap: 8 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  body: { lineHeight: 19 },
  button: { marginTop: 6 },
});
