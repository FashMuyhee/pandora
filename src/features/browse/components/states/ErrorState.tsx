import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { useStorageAccess } from '@/features/access/hooks/useStorageAccess';
import { useTheme } from '@/theme';

import { folderErrorCopy } from '../../utils/listing';

/** Props for `ErrorState`. */
export interface ErrorStateProps {
  /** errno from the failed listing. */
  errorCode: number;
  /** Native error message, shown for unexplained errors. */
  message: string;
}

/** A folder Pandora cannot read (no access, gone, I/O error), with a fix when there is one. */
export function ErrorState({ errorCode, message }: ErrorStateProps) {
  const theme = useTheme();
  const { allFiles, requestAllFiles } = useStorageAccess();
  const { title, body, denied } = folderErrorCopy(errorCode, message, allFiles);
  return (
    <View style={styles.root}>
      <IconWell icon="warn" size={56} radius={18} iconSize={26} background={theme.colors.dangerSoft} color={theme.colors.danger} />
      <Text variant="title">{title}</Text>
      <Text variant="subhead" tone="secondary" style={styles.body}>
        {body}
      </Text>
      {denied && !allFiles && (
        <View style={styles.button}>
          <Button label="Allow all files access" onPress={requestAllFiles} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { paddingTop: 40, gap: 10 },
  body: { lineHeight: 19 },
  button: { marginTop: 10 },
});
