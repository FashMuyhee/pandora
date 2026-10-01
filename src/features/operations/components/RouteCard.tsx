import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `RouteCard`. */
export interface RouteCardProps {
  from: string;
  to: string;
}

/** Where a job read from and wrote to, one folder per line. */
export function RouteCard({ from, to }: RouteCardProps) {
  const theme = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
      <Text variant="callout" tone="secondary" numberOfLines={2}>
        {from}
      </Text>
      <Icon name="arrowDown" size={16} color={theme.colors.textTertiary} strokeWidth={2} />
      <Text variant="callout" numberOfLines={2}>
        {to}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: 14, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, gap: 6 },
});
