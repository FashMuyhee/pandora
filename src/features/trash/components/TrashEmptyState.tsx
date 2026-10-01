import { StyleSheet, View } from 'react-native';

import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Empty Trash: icon, title and an explanation of what Trash is for. */
export function TrashEmptyState() {
  const theme = useTheme();
  return (
    <View style={styles.root}>
      <IconWell icon="trash" size={88} radius={28} iconSize={38} strokeWidth={1.6} background={theme.colors.control} color={theme.colors.textSecondary} />
      <Text variant="title" style={styles.title}>
        Trash is empty
      </Text>
      <Text variant="bodyRegular" tone="secondary" style={styles.body}>
        Deleted files wait here before they are gone for good.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { marginTop: 72, paddingHorizontal: 40, alignItems: 'center' },
  title: { marginTop: 18, fontSize: 22, letterSpacing: -0.5, textAlign: 'center' },
  body: { marginTop: 8, fontSize: 15, lineHeight: 22, textAlign: 'center' },
});
