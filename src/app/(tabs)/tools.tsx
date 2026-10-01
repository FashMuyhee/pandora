import { View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { Icon, type IconName } from '@/components/ui/Icon';
import { ScreenTitle } from '@/components/ui/ScreenTitle';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

const TOOLS: { title: string; sub: string; icon: IconName }[] = [
  { title: 'Duplicates', sub: 'Identical files', icon: 'duplicates' },
  { title: 'Large files', sub: 'Over 100 MB', icon: 'largeFiles' },
  { title: 'Apps', sub: 'Installed apps', icon: 'apps' },
  { title: 'Network', sub: 'SMB, SFTP, LAN', icon: 'network' },
  { title: 'Wi-Fi transfer', sub: 'Share with a browser', icon: 'wifi' },
  { title: 'Vault', sub: 'Private files', icon: 'vault' },
  { title: 'Trash', sub: 'Recently deleted', icon: 'trash' },
  { title: 'Operations', sub: 'Copies and moves', icon: 'operations' },
];

/** Tools hub (Tools.dc.html), grid layout. Tiles link to their screens as those land. */
export default function ToolsScreen() {
  const theme = useTheme();
  const tile = {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: theme.radius.card,
  } as const;
  const well = {
    width: 36,
    height: 36,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  } as const;

  return (
    <Screen gap={18}>
      <ScreenTitle title="Tools" subtitle="Space, apps, sharing and privacy" />

      <View style={[tile, { padding: theme.space.lg, flexDirection: 'row', alignItems: 'center', gap: 12 }]}>
        <View style={[well, { width: 40, height: 40 }]}>
          <Icon name="analyzer" color={theme.colors.text} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="headline">Storage analyzer</Text>
          <Text variant="caption" tone="tertiary">
            See what takes up space
          </Text>
        </View>
        <Icon name="chevronRight" size={16} color={theme.colors.textTertiary} strokeWidth={2} />
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {TOOLS.map((t) => (
          <View
            key={t.title}
            accessible
            accessibilityLabel={`${t.title}, ${t.sub}`}
            style={[tile, { width: '48.5%', flexGrow: 1, height: 104, padding: 14, justifyContent: 'space-between' }]}
          >
            <View style={well}>
              <Icon name={t.icon} size={19} color={theme.colors.text} />
            </View>
            <View style={{ gap: 2 }}>
              <Text variant="body" style={{ fontFamily: theme.type.headline.fontFamily }}>
                {t.title}
              </Text>
              <Text variant="caption" tone="tertiary" numberOfLines={1}>
                {t.sub}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </Screen>
  );
}
