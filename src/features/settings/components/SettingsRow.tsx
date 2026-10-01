import { StyleSheet, View } from 'react-native';

import type { IconName } from '@/components/ui/Icon';
import { IconWell } from '@/components/ui/IconWell';
import { ListRow } from '@/components/ui/ListRow';
import { Pill } from '@/components/ui/Pill';
import { StatusDot } from '@/components/ui/StatusDot';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `SettingsRow`. */
export interface SettingsRowProps {
  icon: IconName;
  title: string;
  sub: string;
  /** Makes the row navigable (adds a chevron). */
  onPress?: () => void;
  /** Not built yet: dimmed with a "Soon" pill. */
  soon?: boolean;
  /** Monospace value on the right (e.g. the version). */
  trailing?: string;
  /** Coloured dot + label on the right. */
  status?: { color: string; text: string };
  last?: boolean;
}

/** One row on the Settings page. Rows whose screens don't exist yet say so instead of linking. */
export function SettingsRow({ icon, title, sub, onPress, soon, trailing, status, last }: SettingsRowProps) {
  const theme = useTheme();
  return (
    <ListRow
      title={title}
      subtitle={sub}
      leading={<IconWell icon={icon} size={36} radius={10} iconSize={18} background={theme.colors.surfaceRaised} color={theme.colors.text} />}
      trailing={
        <>
          {status && (
            <View style={styles.status}>
              <StatusDot color={status.color} />
              <Text variant="caption" tone="secondary">
                {status.text}
              </Text>
            </View>
          )}
          {trailing && (
            <Text variant="mono" tone="secondary" style={styles.trailing}>
              {trailing}
            </Text>
          )}
          {soon && <Pill label="Soon" subtle />}
        </>
      }
      accessibilityLabel={`${title}, ${sub}${soon ? ', coming soon' : ''}`}
      chevron={!!onPress}
      onPress={onPress}
      dimmed={soon}
      minHeight={66}
      last={last}
    />
  );
}

const styles = StyleSheet.create({
  status: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  trailing: { fontSize: 13 },
});
