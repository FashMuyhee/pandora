import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { BackButton } from '@/components/ui/BackButton';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `DocumentTopBar`. */
export interface DocumentTopBarProps {
  title: string;
  /** Mono line under the title ("28 lines · 1.1 KB"). */
  subtitle: string;
  /** Tints the subtitle (e.g. amber while there are unsaved edits). */
  subtitleColor?: string;
  /** Round buttons on the right. */
  children?: ReactNode;
}

/** Top bar of the document viewers (text, PDF, APK): back, name with a mono subtitle, actions. */
export function DocumentTopBar({ title, subtitle, subtitleColor, children }: DocumentTopBarProps) {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      <BackButton />
      <View style={styles.title}>
        <Text variant="headline" numberOfLines={1} style={styles.name}>
          {title}
        </Text>
        {!!subtitle && (
          <Text variant="mono" numberOfLines={1} color={subtitleColor ?? theme.colors.textSecondary}>
            {subtitle}
          </Text>
        )}
      </View>
      <View style={styles.actions}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { height: 52, flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 8, paddingRight: 12 },
  title: { flex: 1, minWidth: 0 },
  name: { fontSize: 15 },
  actions: { flexDirection: 'row', gap: 6 },
});
