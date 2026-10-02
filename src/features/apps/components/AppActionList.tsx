import { ActivityIndicator } from 'react-native';

import { Group } from '@/components/ui/Group';
import { Icon } from '@/components/ui/Icon';
import { ListRow } from '@/components/ui/ListRow';
import { useTheme } from '@/theme';

/** Props for `AppActionList`. */
export interface AppActionListProps {
  backupState: 'idle' | 'working' | 'done';
  /** Where the backup went, once done. */
  backupPath: string;
  /** The app is split into several APKs (backed up as one .apks file). */
  split: boolean;
  onBackup: () => void;
  onSettings: () => void;
  onUninstall: () => void;
}

/** Backup APK, App info and Uninstall rows (AppDetail artboard). */
export function AppActionList({ backupState, backupPath, split, onBackup, onSettings, onUninstall }: AppActionListProps) {
  const theme = useTheme();
  const done = backupState === 'done';
  return (
    <Group>
      <ListRow
        title={done ? 'APK saved' : 'Backup APK'}
        subtitle={done ? backupPath : split ? 'Saves all split APKs as one .apks file' : 'Saves the APK to Backups / APKs'}
        leading={
          backupState === 'working' ? (
            <ActivityIndicator size="small" color={theme.colors.text} />
          ) : (
            <Icon name={done ? 'check' : 'download'} color={done ? theme.colors.success : theme.colors.text} />
          )
        }
        minHeight={62}
        onPress={backupState === 'working' ? undefined : onBackup}
      />
      <ListRow title="App info in Android settings" leading={<Icon name="info" color={theme.colors.text} />} chevron onPress={onSettings} />
      <ListRow title="Uninstall" tone="danger" leading={<Icon name="trash" color={theme.colors.danger} />} onPress={onUninstall} last />
    </Group>
  );
}
