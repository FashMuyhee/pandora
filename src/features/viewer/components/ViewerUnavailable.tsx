import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `ViewerUnavailable`. */
export interface ViewerUnavailableProps {
  title: string;
  message: string;
  /** Offers "Open with" when set. */
  onOpenWith?: () => void;
}

/** Centred notice when a viewer can't show a file (too large, unreadable, damaged), with Open with. */
export function ViewerUnavailable({ title, message, onOpenWith }: ViewerUnavailableProps) {
  const theme = useTheme();
  return (
    <View style={styles.box}>
      <IconWell icon="warn" size={56} radius={18} iconSize={26} background={theme.colors.surfaceRaised} color={theme.colors.textSecondary} />
      <Text variant="headline">{title}</Text>
      <Text variant="subhead" tone="secondary" style={styles.message}>
        {message}
      </Text>
      {onOpenWith && <Button label="Open with…" onPress={onOpenWith} />}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 32 },
  message: { textAlign: 'center' },
});
