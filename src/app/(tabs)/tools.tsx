import { router, type Href } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { Touchable } from '@/components/ui/controls';
import { Icon, type IconName } from '@/components/ui/Icon';
import { ScreenTitle } from '@/components/ui/ScreenTitle';
import { Text } from '@/components/ui/Text';
import { segmentsFor, timeAgo, useStorageScan } from '@/features/storage/useStorageScan';
import { keys, usePersisted } from '@/lib/store';
import { formatBytes, formatCount } from '@/lib/format';
import { useTheme } from '@/theme';

interface Tool {
  title: string;
  sub: string;
  icon: IconName;
  /** Route when the tool exists; otherwise the tile is marked "Soon". */
  href?: Href;
}

const TOOLS: Tool[] = [
  { title: 'Duplicates', sub: 'Identical files', icon: 'duplicates' },
  { title: 'Large files', sub: 'Over 100 MB', icon: 'largeFiles' },
  { title: 'Apps', sub: 'Installed apps', icon: 'apps' },
  { title: 'Network', sub: 'SMB, SFTP, LAN', icon: 'network' },
  { title: 'Wi-Fi transfer', sub: 'Share with a browser', icon: 'wifi' },
  { title: 'Vault', sub: 'Private files', icon: 'vault' },
  { title: 'Trash', sub: 'Recently deleted', icon: 'trash' },
  { title: 'Operations', sub: 'Copies and moves', icon: 'operations' },
];

/** Tools hub (Tools.dc.html) with grid/list toggle and live analyzer stats. */
export default function ToolsScreen() {
  const theme = useTheme();
  const [view, setView] = usePersisted<'grid' | 'list'>(`${keys.viewDefault}.tools`, 'grid');
  const { primary, scan, scannedAt, scanning } = useStorageScan();
  const used = primary ? primary.totalBytes - primary.freeBytes : 0;
  const segments = segmentsFor(scan, used, theme.colors.category).sort((a, b) => b.bytes - a.bytes);

  return (
    <Screen gap={18}>
      <ScreenTitle
        title="Tools"
        subtitle="Space, apps, sharing and privacy"
        accessory={<ViewToggle value={view} onChange={setView} />}
      />

      <View
        accessible
        accessibilityLabel={`Storage analyzer. ${formatBytes(used)} used of ${primary ? formatBytes(primary.totalBytes) : 'unknown'}. Coming soon.`}
        style={{
          borderRadius: theme.radius.card,
          backgroundColor: theme.colors.surface,
          borderWidth: 1,
          borderColor: theme.colors.border,
          padding: 16,
          gap: 14,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: theme.colors.surfaceRaised, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="analyzer" color={theme.colors.text} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="headline">Storage analyzer</Text>
            <Text variant="caption" tone="tertiary" tabular>
              {scanning && !scan
                ? 'Scanning…'
                : scan && scannedAt
                  ? `Scanned ${timeAgo(scannedAt)} · ${formatCount(scan.totalFiles)} files`
                  : 'Needs All files access'}
            </Text>
          </View>
          <SoonPill />
        </View>
        <MiniTreemap segments={segments} />
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
          <Text variant="mono" style={{ fontSize: 20, lineHeight: 24, fontFamily: theme.type.mono.fontFamily }}>
            {formatBytes(used)}
          </Text>
          <Text variant="subhead" tone="secondary">
            used of {primary ? formatBytes(primary.totalBytes) : '—'}
          </Text>
        </View>
      </View>

      {view === 'grid' ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {TOOLS.map((t) => (
            <ToolTile key={t.title} tool={t} />
          ))}
        </View>
      ) : (
        <View style={{ borderRadius: theme.radius.card, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, overflow: 'hidden' }}>
          {TOOLS.map((t, i) => (
            <ToolRow key={t.title} tool={t} last={i === TOOLS.length - 1} />
          ))}
        </View>
      )}
    </Screen>
  );
}

function ViewToggle({ value, onChange }: { value: 'grid' | 'list'; onChange: (v: 'grid' | 'list') => void }) {
  const theme = useTheme();
  const option = (v: 'grid' | 'list', icon: IconName, label: string) => {
    const on = value === v;
    return (
      <Pressable
        accessibilityRole="radio"
        accessibilityLabel={label}
        accessibilityState={{ checked: on }}
        onPress={() => onChange(v)}
        style={{ width: 38, height: 36, borderRadius: 18, backgroundColor: on ? theme.colors.primary : 'transparent', alignItems: 'center', justifyContent: 'center' }}
      >
        <Icon name={icon} size={17} color={on ? theme.colors.onPrimary : theme.colors.textSecondary} strokeWidth={2} />
      </Pressable>
    );
  };
  return (
    <View
      accessibilityRole="radiogroup"
      style={{ flexDirection: 'row', padding: 3, borderRadius: 22, backgroundColor: theme.colors.control, borderWidth: 1, borderColor: theme.colors.border }}
    >
      {option('grid', 'grid', 'Grid view')}
      {option('list', 'list', 'List view')}
    </View>
  );
}

function MiniTreemap({ segments }: { segments: { key: string; bytes: number; color: string }[] }) {
  const top = segments.slice(0, 5);
  const [a, b, c, d, e] = top;
  const cell = (s: (typeof top)[number] | undefined, radius: number, flex: number) =>
    s ? (
      <View key={s.key} style={{ flex, borderRadius: radius, backgroundColor: `${s.color}38`, borderWidth: 1, borderColor: `${s.color}59` }} />
    ) : (
      <View style={{ flex }} />
    );
  if (!a) return <View style={{ height: 47 }} />;
  return (
    <View aria-hidden style={{ height: 47, flexDirection: 'row', gap: 3 }}>
      <View style={{ flex: 5 }}>{cell(a, 8, 1)}</View>
      <View style={{ flex: 5, gap: 3 }}>
        <View style={{ flex: 26, flexDirection: 'row', gap: 3 }}>
          {cell(b, 8, 3)}
          {cell(c, 8, 2)}
        </View>
        <View style={{ flex: 18, flexDirection: 'row', gap: 3 }}>
          {cell(d, 6, 3)}
          {cell(e, 6, 2)}
        </View>
      </View>
    </View>
  );
}

function SoonPill() {
  const theme = useTheme();
  return (
    <View style={{ height: 22, paddingHorizontal: 8, borderRadius: 11, backgroundColor: theme.colors.control, justifyContent: 'center' }}>
      <Text variant="micro" tone="secondary">
        Soon
      </Text>
    </View>
  );
}

function ToolTile({ tool }: { tool: Tool }) {
  const theme = useTheme();
  const body = (
    <>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View style={{ width: 36, height: 36, borderRadius: theme.radius.md, backgroundColor: theme.colors.surfaceRaised, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={tool.icon} size={19} color={theme.colors.text} />
        </View>
        {!tool.href && <SoonPill />}
      </View>
      <View style={{ gap: 2 }}>
        <Text variant="body" style={{ fontFamily: theme.type.headline.fontFamily }}>
          {tool.title}
        </Text>
        <Text variant="caption" tone="tertiary" numberOfLines={1}>
          {tool.sub}
        </Text>
      </View>
    </>
  );
  const style = {
    width: '48.5%' as const,
    flexGrow: 1,
    height: 104,
    padding: 14,
    justifyContent: 'space-between' as const,
    borderRadius: theme.radius.card,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  };
  if (!tool.href) {
    return (
      <View accessible accessibilityLabel={`${tool.title}, ${tool.sub}, coming soon`} style={style}>
        {body}
      </View>
    );
  }
  const href = tool.href;
  return (
    <Touchable accessibilityRole="button" accessibilityLabel={`${tool.title}, ${tool.sub}`} onPress={() => router.push(href)} style={style}>
      {body}
    </Touchable>
  );
}

function ToolRow({ tool, last }: { tool: Tool; last: boolean }) {
  const theme = useTheme();
  const href = tool.href;
  const style = {
    height: 55,
    paddingHorizontal: 16,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 14,
    borderBottomWidth: last ? 0 : 1,
    borderBottomColor: theme.colors.separator,
  };
  const body = (
    <>
      <Icon name={tool.icon} color={theme.colors.text} />
      <Text variant="body" style={{ flex: 1 }}>
        {tool.title}
      </Text>
      {href ? (
        <Icon name="chevronRight" size={16} color={theme.colors.textTertiary} strokeWidth={2} />
      ) : (
        <SoonPill />
      )}
    </>
  );
  if (!href) {
    return (
      <View accessible accessibilityLabel={`${tool.title}, coming soon`} style={style}>
        {body}
      </View>
    );
  }
  return (
    <Touchable accessibilityRole="button" onPress={() => router.push(href)} style={style}>
      {body}
    </Touchable>
  );
}
