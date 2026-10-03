import { Group } from '@/components/ui/Group';
import { Text } from '@/components/ui/Text';
import { BulletList } from '@/components/ui/BulletList';
import { SettingGroup } from '@/features/settings/components/SettingGroup';
import { SettingsScaffold } from '@/features/settings/components/SettingsScaffold';
import { SettingsSection } from '@/features/settings/components/SettingsSection';

import { BACKUP_EXCLUDES, BACKUP_INCLUDES } from '../constants';
import { useSettingsBackup } from '../hooks/useSettingsBackup';
import { BackupActionRow } from './BackupActionRow';

/** Backup of settings: export your setup to a file, or restore one (for a new phone or a reinstall). */
export function BackupContent() {
  const b = useSettingsBackup();
  return (
    <SettingsScaffold title="Backup of settings" parent="Settings">
      <Group>
        <BackupActionRow icon="download" title="Export settings" sub={b.exportNote ?? b.lastExport} action="Export" onPress={b.runExport} />
        <BackupActionRow
          icon="restore"
          title="Restore from file"
          sub={b.restoreNote?.text ?? 'Pick a pandora-settings file'}
          subError={b.restoreNote?.error}
          action={b.busy ? 'Restoring…' : 'Restore'}
          onPress={b.runRestore}
          disabled={b.busy}
          last
        />
      </Group>
      <SettingsSection title="What's in a backup">
        <SettingGroup caption={BACKUP_EXCLUDES}>
          <BulletList items={BACKUP_INCLUDES} />
        </SettingGroup>
      </SettingsSection>
      <Text variant="caption" tone="tertiary" style={{ textAlign: 'center' }}>
        The file is plain JSON in Download. Keep it, or move it to your new phone.
      </Text>
    </SettingsScaffold>
  );
}
