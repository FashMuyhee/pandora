import Constants from 'expo-constants';
import { router } from 'expo-router';

import { Group } from '@/components/ui/Group';
import { Text } from '@/components/ui/Text';
import { useStorageAccess } from '@/features/access/hooks/useStorageAccess';
import { SettingsRow } from '@/features/settings/components/SettingsRow';
import { SettingsScaffold } from '@/features/settings/components/SettingsScaffold';
import { SettingsSection } from '@/features/settings/components/SettingsSection';
import { appearanceSummary, storageAccessSummary } from '@/features/settings/utils/labels';
import { useTheme, useThemeSettings } from '@/theme';

/** Settings (Settings.dc.html). Rows whose screens are not built yet say so instead of linking. */
export default function SettingsScreen() {
  const theme = useTheme();
  const [settings] = useThemeSettings();
  const { mode, folders, requestAllFiles } = useStorageAccess();
  const fullAccess = mode === 'all';

  return (
    <SettingsScaffold title="Settings">
      <SettingsSection title="General">
        <Group>
          <SettingsRow icon="palette" title="Appearance" sub={appearanceSummary(settings)} onPress={() => router.push('/settings/appearance')} />
          <SettingsRow
            icon="sdCard"
            title="Storage access"
            sub={storageAccessSummary(mode, folders.length)}
            status={{ color: fullAccess ? theme.colors.success : theme.colors.warning, text: fullAccess ? 'All good' : 'Limited' }}
            onPress={fullAccess ? undefined : requestAllFiles}
          />
          <SettingsRow icon="trash" title="Files & trash" sub="Trash, hidden files, default view" soon last />
        </Group>
      </SettingsSection>

      <SettingsSection title="Privacy & power">
        <Group>
          <SettingsRow icon="vault" title="Security & vault" sub="App lock and private files" soon />
          <SettingsRow icon="wifi" title="Network" sub="Saved connections, Wi-Fi transfer" soon />
          <SettingsRow icon="chip" title="AI" sub="On-device only · cloud off" soon last />
        </Group>
      </SettingsSection>

      <SettingsSection title="Data">
        <Group>
          <SettingsRow icon="refresh" title="Backup of settings" sub="Export and restore your setup" soon />
          <SettingsRow icon="info" title="About" sub="Licenses, logs, version" trailing={Constants.expoConfig?.version ?? '0.1.0'} last />
        </Group>
      </SettingsSection>

      <Text variant="caption" tone="tertiary" style={{ textAlign: 'center' }}>
        Pandora keeps settings on this phone. No account, no analytics.
      </Text>
    </SettingsScaffold>
  );
}
