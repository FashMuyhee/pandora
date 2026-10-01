import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `EmptyState`. */
export interface EmptyStateProps {
  /** Show the "New folder" button (writable POSIX folders only). */
  canCreate: boolean;
  onCreate: () => void;
}

/** EmptyFolder artboard: folder icon, message, and New folder. */
export function EmptyState({ canCreate, onCreate }: EmptyStateProps) {
  const theme = useTheme();
  const tone = theme.colors.kinds.folder;
  return (
    <View style={styles.root}>
      <IconWell icon="folder" size={72} radius={24} iconSize={34} strokeWidth={1.6} background={tone.bg} color={tone.fg} style={styles.icon} />
      <Text variant="title" style={styles.center}>
        This folder is empty
      </Text>
      <Text variant="subhead" tone="secondary" style={[styles.center, styles.body]}>
        {canCreate ? 'Make a folder inside it to get started.' : 'Nothing here yet.'}
      </Text>
      {canCreate && (
        <View style={styles.button}>
          <Button label="New folder" variant="secondary" onPress={onCreate} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', paddingTop: 56, paddingHorizontal: 12, gap: 10 },
  icon: { marginBottom: 6 },
  center: { textAlign: 'center' },
  body: { lineHeight: 19 },
  button: { marginTop: 10, alignSelf: 'stretch' },
});
