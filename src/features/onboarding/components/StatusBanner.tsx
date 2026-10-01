import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `StatusBanner`. */
export interface StatusBannerProps {
  label: string;
  /** Pill: tinted rounded background. Plain: text only. */
  variant?: 'pill' | 'plain';
}

/** Green check + message confirming a granted permission ("All files access is on"). */
export function StatusBanner({ label, variant = 'pill' }: StatusBannerProps) {
  const theme = useTheme();
  const pill = variant === 'pill';
  return (
    <View
      accessibilityRole="text"
      accessibilityLiveRegion="polite"
      style={[styles.row, pill ? { height: 48, borderRadius: 24, backgroundColor: theme.colors.successSoft } : { height: 44 }]}
    >
      <Icon name="check" size={pill ? 16 : 18} color={theme.colors.success} strokeWidth={pill ? 2.6 : 2.4} />
      <Text variant="label" color={theme.colors.success}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
});
