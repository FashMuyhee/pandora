import Constants from 'expo-constants';
import { router } from 'expo-router';
import { View } from 'react-native';

import { Group, Touchable } from '@/components/ui/controls';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useStorageAccess } from '@/features/access/useStorageAccess';
import { SettingsScaffold, SettingsSection } from '@/features/settings/SettingsScaffold';
import { useTheme, useThemeSettings } from '@/theme';

const THEME_NAMES = { system: 'System', light: 'Light', dark: 'Dark', amoled: 'AMOLED' } as const;

/** Settings (Settings.dc.html). Rows whose screens are not built yet say so instead of linking. */
export default function SettingsScreen() {
  const theme = useTheme();
  const [settings] = useThemeSettings();
  const { mode, folders, requestAllFiles } = useStorageAccess();
  const accentName = settings.accent[0]!.toUpperCase() + settings.accent.slice(1);

  const storageSub =
    mode === 'all' ? 'All files' : mode === 'folders' ? `${folders.length} picked ${folders.length === 1 ? 'folder' : 'folders'}` : 'No access yet';

  return (
    <SettingsScaffold title="Settings">
      <SettingsSection title="General">
        <Group>
          <Row
            icon="palette"
            title="Appearance"
            sub={`${THEME_NAMES[settings.theme]} · ${accentName} accent · ${settings.density === 'compact' ? 'Compact' : 'Comfortable'}`}
            onPress={() => router.push('/settings/appearance')}
          />
          <Row
            icon="sdCard"
            title="Storage access"
            sub={storageSub}
            status={{ color: mode === 'all' ? theme.colors.success : theme.colors.warning, text: mode === 'all' ? 'All good' : 'Limited' }}
            onPress={mode === 'all' ? undefined : requestAllFiles}
          />
          <Row icon="trash" title="Files & trash" sub="Trash, hidden files, default view" soon last />
        </Group>
      </SettingsSection>

      <SettingsSection title="Privacy & power">
        <Group>
          <Row icon="vault" title="Security & vault" sub="App lock and private files" soon />
          <Row icon="wifi" title="Network" sub="Saved connections, Wi-Fi transfer" soon />
          <Row icon="chip" title="AI" sub="On-device only · cloud off" soon last />
        </Group>
      </SettingsSection>

      <SettingsSection title="Data">
        <Group>
          <Row icon="refresh" title="Backup of settings" sub="Export and restore your setup" soon />
          <Row icon="info" title="About" sub="Licenses, logs, version" trailing={Constants.expoConfig?.version ?? '0.1.0'} last />
        </Group>
      </SettingsSection>

      <Text variant="caption" tone="tertiary" style={{ textAlign: 'center' }}>
        Pandora keeps settings on this phone. No account, no analytics.
      </Text>
    </SettingsScaffold>
  );
}

function Row({
  icon,
  title,
  sub,
  onPress,
  soon,
  trailing,
  status,
  last,
}: {
  icon: IconName;
  title: string;
  sub: string;
  onPress?: () => void;
  soon?: boolean;
  trailing?: string;
  status?: { color: string; text: string };
  last?: boolean;
}) {
  const theme = useTheme();
  const content = (
    <>
      <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: theme.colors.surfaceRaised, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={18} color={theme.colors.text} />
      </View>
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <Text variant="body">{title}</Text>
        <Text variant="caption" tone="tertiary" numberOfLines={2}>
          {sub}
        </Text>
      </View>
      {status && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: status.color }} />
          <Text variant="caption" tone="secondary">
            {status.text}
          </Text>
        </View>
      )}
      {trailing && (
        <Text variant="mono" tone="secondary" style={{ fontSize: 13 }}>
          {trailing}
        </Text>
      )}
      {soon && (
        <View style={{ height: 22, paddingHorizontal: 8, borderRadius: 11, backgroundColor: theme.colors.surfaceRaised, justifyContent: 'center' }}>
          <Text variant="micro" tone="tertiary">
            Soon
          </Text>
        </View>
      )}
      {onPress && <Icon name="chevronRight" size={16} color={theme.colors.textTertiary} strokeWidth={2} />}
    </>
  );
  const style = {
    minHeight: 66,
    paddingVertical: 10,
    paddingHorizontal: 16,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 14,
    borderBottomWidth: last ? 0 : 1,
    borderBottomColor: theme.colors.separator,
    opacity: soon ? 0.6 : 1,
  };
  if (!onPress) {
    return (
      <View accessible accessibilityLabel={`${title}, ${sub}${soon ? ', coming soon' : ''}`} style={style}>
        {content}
      </View>
    );
  }
  return (
    <Touchable accessibilityRole="button" accessibilityLabel={`${title}, ${sub}`} onPress={onPress} style={style}>
      {content}
    </Touchable>
  );
}
