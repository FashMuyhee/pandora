import { Pressable, StyleSheet, View } from 'react-native';

import { Group } from '@/components/ui/Group';
import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { SettingsScaffold } from '@/features/settings/components/SettingsScaffold';
import { SettingsSection } from '@/features/settings/components/SettingsSection';
import { useTheme } from '@/theme';

import { PRIVACY_POINTS, WHATS_NEW } from '../constants';
import { useAbout } from '../hooks/useAbout';
import { AboutHeader } from './AboutHeader';
import { BulletList } from '@/components/ui/BulletList';
import { ExpandRow } from './ExpandRow';
import { LicenseList } from './LicenseList';

/** About (About artboard): version, what's new, privacy, exporting logs and open-source licences. */
export function AboutContent() {
  const theme = useTheme();
  const a = useAbout();
  const done = a.logs.state === 'done';
  return (
    <SettingsScaffold title="About" parent="Settings">
      <AboutHeader versionLine={a.versionLine} />
      <Group>
        <ExpandRow icon="refresh" title="What's new" sub={a.versionLine} open={a.section === 'whatsNew'} onToggle={() => a.toggleSection('whatsNew')}>
          <BulletList items={WHATS_NEW} />
        </ExpandRow>
        <ExpandRow icon="shield" title="Privacy" sub="No analytics, no ads, no account" open={a.section === 'privacy'} onToggle={() => a.toggleSection('privacy')}>
          <BulletList items={PRIVACY_POINTS} />
        </ExpandRow>
        <View style={styles.row}>
          <IconWell icon="document" size={36} radius={10} iconSize={18} background={theme.colors.surfaceRaised} color={theme.colors.text} />
          <View style={styles.text}>
            <Text variant="body">Export logs</Text>
            <Text variant="caption" color={a.logs.state === 'failed' ? theme.colors.danger : theme.colors.textTertiary} numberOfLines={1}>
              {a.logs.note}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            disabled={a.logs.state === 'working'}
            onPress={a.runExport}
            style={[styles.button, { backgroundColor: done ? theme.colors.successSoft : theme.colors.primary }]}
          >
            <Text variant="callout" color={done ? theme.colors.success : theme.colors.onPrimary}>
              {done ? 'Saved' : 'Export'}
            </Text>
          </Pressable>
        </View>
      </Group>
      <SettingsSection title="Open-source licenses">
        <LicenseList open={a.license} onToggle={a.toggleLicense} />
      </SettingsSection>
    </SettingsScaffold>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 10 },
  text: { flex: 1, gap: 2 },
  button: { height: 34, paddingHorizontal: 14, borderRadius: 17, justifyContent: 'center' },
});
