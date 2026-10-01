import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { Touchable } from '@/components/ui/controls';
import { Icon, type IconName } from '@/components/ui/Icon';
import { IconButton } from '@/components/ui/IconButton';
import { Text } from '@/components/ui/Text';
import { basename, joinPath, kindIcon, kindOf } from '@/lib/files';
import { formatBytes, formatCount, splitBytes } from '@/lib/format';
import { videoThumb } from '@/lib/videoThumbs';
import { segmentsFor, useStorageScan } from '@/features/storage/useStorageScan';
import { useTheme } from '@/theme';

/** Home (Main.dc.html): storage summary, categories, quick filters and pinned folders. */
export default function HomeScreen() {
  const theme = useTheme();
  const { primary, removable, scan, scanning } = useStorageScan();
  const total = primary?.totalBytes ?? 0;
  const free = primary?.freeBytes ?? 0;
  const used = Math.max(total - free, 0);
  const usedParts = splitBytes(used);
  const c = theme.colors.category;
  const segments = segmentsFor(scan, used, { ...c });
  const root = primary?.path ?? '/storage/emulated/0';
  const openFolder = (name: string) => router.push({ pathname: '/files/folder', params: { path: joinPath(root, name) } });

  return (
    <Screen>
      <View style={{ height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 26, height: 26, borderRadius: theme.radius.sm, backgroundColor: theme.colors.accent, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="logo" size={16} color={theme.colors.onPrimary} strokeWidth={2.4} />
          </View>
          <Text variant="title" accessibilityRole="header">
            Pandora
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: theme.space.sm }}>
          <IconButton icon="search" accessibilityLabel="Search" onPress={() => router.push('/search')} />
          <IconButton icon="settings" accessibilityLabel="Settings" onPress={() => router.push('/settings')} />
        </View>
      </View>

      <View style={{ gap: 14 }}>
        <Text variant="subhead" tone="secondary" style={{ letterSpacing: 0.2 }}>
          Internal storage
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10 }}>
          <Text variant="display" tabular>
            {usedParts.value}
          </Text>
          <Text variant="body" tone="secondary" style={{ fontSize: 17 }}>
            {usedParts.unit} of {formatBytes(total)}
          </Text>
        </View>
        <Touchable
          accessibilityRole="button"
          accessibilityLabel={`Storage breakdown: ${segments.map((s) => `${s.label} ${formatBytes(s.bytes)}`).join(', ')}, ${formatBytes(free)} free`}
          onPress={() => router.push('/tools')}
          style={{ flexDirection: 'row', gap: 3, height: 6, borderRadius: 3 }}
        >
          {segments.map((s) => (
            <View key={s.key} style={{ flex: Math.max(s.bytes / total, 0.006), backgroundColor: s.color, borderRadius: 3 }} />
          ))}
          <View style={{ flex: Math.max(free / total, 0.006), backgroundColor: c.free, borderRadius: 3 }} />
        </Touchable>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text variant="caption" tone="secondary">
            {formatBytes(free)} free{scanning ? ' · scanning…' : ''}
          </Text>
          <Touchable accessibilityRole="link" onPress={() => router.navigate('/clean')} hitSlop={10} style={{ borderRadius: 6 }}>
            <Text variant="caption" color={theme.colors.accent} style={{ fontFamily: theme.type.callout.fontFamily }}>
              Free up space
            </Text>
          </Touchable>
        </View>
        {scan && <Legend segments={segments} />}

        {removable.map((v) => (
          <Touchable
            key={v.path}
            accessibilityRole="button"
            accessibilityLabel={`${v.label}, ${formatBytes(v.totalBytes - v.freeBytes)} of ${formatBytes(v.totalBytes)} used`}
            onPress={() => router.push({ pathname: '/files/folder', params: { path: v.path } })}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              paddingVertical: 12,
              paddingHorizontal: 14,
              borderRadius: theme.radius.lg,
              backgroundColor: theme.colors.surface,
              borderWidth: 1,
              borderColor: theme.colors.border,
            }}
          >
            <Icon name="sdCard" size={18} color={theme.colors.textSecondary} />
            <Text variant="body" style={{ flex: 1, fontSize: 14 }}>
              {v.isRemovable ? 'SD card' : v.label}
            </Text>
            <View style={{ width: 72, height: 4, borderRadius: 2, backgroundColor: c.free, overflow: 'hidden' }}>
              <View style={{ width: `${((v.totalBytes - v.freeBytes) / v.totalBytes) * 100}%`, height: 4, backgroundColor: theme.colors.accent }} />
            </View>
            <Text variant="mono" tone="secondary">
              {Math.round((v.totalBytes - v.freeBytes) / 1e9)}/{Math.round(v.totalBytes / 1e9)} GB
            </Text>
          </Touchable>
        ))}
      </View>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <CategoryTile
          title="Photos"
          icon="image"
          color={c.photos}
          sub={scan ? `${formatCount(scan.photos.files)} · ${formatBytes(scan.photos.bytes)}` : '—'}
          onPress={() => openFolder('DCIM')}
          preview={scan?.photos.latestPath}
          tall
        />
        <View style={{ flex: 1, gap: 10 }}>
          <CategoryTile
            title="Videos"
            icon="video"
            color={c.videos}
            sub={scan ? `${formatCount(scan.videos.files)} · ${formatBytes(scan.videos.bytes)}` : '—'}
            onPress={() => openFolder('Movies')}
            preview={scan?.videos.latestPath}
            video
          />
          <CategoryTile
            title="Documents"
            icon="document"
            color={c.documents}
            sub={scan ? `${formatCount(scan.documents.files)} · ${formatBytes(scan.documents.bytes)}` : '—'}
            onPress={() => openFolder('Documents')}
            latestFile={scan?.documents.latestPath}
          />
        </View>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <QuickChip label="Downloads" icon="download" color={theme.colors.accent} onPress={() => openFolder('Download')} />
        <QuickChip label="Audio" icon="audio" color={c.audio} count={scan ? formatCount(scan.audio.files) : undefined} onPress={() => router.push({ pathname: '/search', params: { q: '.mp3' } })} />
        <QuickChip label="APKs" icon="apk" color={c.apps} count={scan ? formatCount(scan.apps.files) : undefined} onPress={() => router.push({ pathname: '/search', params: { q: '.apk' } })} />
        <QuickChip label="Archives" icon="archive" color={c.archives} count={scan ? formatCount(scan.archives.files) : undefined} onPress={() => router.push({ pathname: '/search', params: { q: '.zip' } })} />
      </View>

      <View>
        <Text variant="title" style={{ marginBottom: 6 }}>
          Pinned
        </Text>
        {[
          { name: 'Download', path: 'Internal' },
          { name: 'DCIM', path: 'Camera' },
          { name: 'Documents', path: 'Internal' },
        ].map((p) => (
          <Touchable
            key={p.name}
            accessibilityRole="button"
            onPress={() => openFolder(p.name)}
            style={{
              height: 60,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 14,
              borderBottomWidth: 1,
              borderBottomColor: theme.colors.separator,
            }}
          >
            <Icon name="folder" size={22} color={c.folder} />
            <Text variant="body" style={{ flex: 1 }}>
              {p.name}
            </Text>
            <Text variant="caption" tone="tertiary">
              {p.path}
            </Text>
          </Touchable>
        ))}
      </View>
    </Screen>
  );
}

function Legend({ segments }: { segments: { key: string; label: string; bytes: number; color: string }[] }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 6 }}>
      {segments.map((s) => (
        <View key={s.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: s.color }} />
          <Text variant="caption" tone="tertiary">
            {s.label} {formatBytes(s.bytes)}
          </Text>
        </View>
      ))}
    </View>
  );
}

/**
 * Category tile. Photos and Videos show their newest file as a full-bleed thumbnail; Documents
 * names its newest file. Falls back to the plain tile when there is none or it can't be decoded.
 */
function CategoryTile({
  title,
  sub,
  icon,
  color,
  tall,
  preview,
  video,
  latestFile,
  onPress,
}: {
  title: string;
  sub: string;
  icon: IconName;
  color: string;
  tall?: boolean;
  /** Absolute path of an image or video to show behind the labels. */
  preview?: string;
  video?: boolean;
  /** Absolute path of a file to name on the tile (Documents). */
  latestFile?: string;
  onPress: () => void;
}) {
  const theme = useTheme();
  const [failed, setFailed] = useState<string | null>(null);
  // Videos show a JPEG frame from the core; pictures load directly.
  const [frame, setFrame] = useState<{ of: string; path: string } | null>(null);
  useEffect(() => {
    if (!video || !preview) return;
    let alive = true;
    videoThumb(preview).then((jpeg) => {
      if (!alive) return;
      if (jpeg) setFrame({ of: preview, path: jpeg });
      else setFailed(preview);
    });
    return () => {
      alive = false;
    };
  }, [video, preview]);
  const source = video ? (frame && frame.of === preview ? frame.path : undefined) : preview;
  const image = preview && failed !== preview ? source : undefined;
  const fg = image ? '#FFFFFF' : undefined;
  const latestKind = latestFile ? kindOf({ name: latestFile, kind: 'file' }) : null;

  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${sub}`}
      onPress={onPress}
      style={{
        flex: 1,
        height: tall ? 230 : 110,
        borderRadius: theme.radius.card,
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.border,
        overflow: 'hidden',
      }}
    >
      {image && (
        <>
          <Image
            source={{ uri: `file://${image}` }}
            recyclingKey={image}
            contentFit="cover"
            transition={200}
            onError={() => setFailed(preview ?? null)}
            style={StyleSheet.absoluteFill}
            accessible={false}
          />
          <LinearGradient colors={['rgba(0,0,0,0.28)', 'rgba(0,0,0,0)', 'rgba(0,0,0,0.62)']} locations={[0, 0.4, 1]} style={StyleSheet.absoluteFill} />
        </>
      )}
      <View style={{ flex: 1, padding: 14, justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          {image ? (
            <View style={{ width: tall ? 40 : 34, height: tall ? 40 : 34, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.32)', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={icon} size={tall ? 20 : 17} color="#FFFFFF" />
            </View>
          ) : (
            <Icon name={icon} size={tall ? 28 : 24} color={color} />
          )}
          {image && video && (
            <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: 'rgba(255,255,255,0.88)', alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ marginLeft: 2, width: 0, height: 0, borderLeftWidth: 9, borderTopWidth: 6, borderBottomWidth: 6, borderLeftColor: '#0A0A0C', borderTopColor: 'transparent', borderBottomColor: 'transparent' }} />
            </View>
          )}
          {!image && latestFile && latestKind && (
            // Newest document: a small kind chip with its name.
            <View
              accessibilityLabel={`Newest: ${basename(latestFile)}`}
              style={{ flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 4, paddingRight: 8, height: 26, borderRadius: 13, backgroundColor: theme.colors.surfaceRaised }}
            >
              <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: theme.colors.kinds[latestKind].bg, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={kindIcon[latestKind]} size={11} color={theme.colors.kinds[latestKind].fg} />
              </View>
              <Text variant="micro" tone="secondary" numberOfLines={1} style={{ flexShrink: 1 }}>
                {basename(latestFile)}
              </Text>
            </View>
          )}
        </View>
        <View>
          <Text variant="body" color={fg} style={{ fontFamily: theme.type.label.fontFamily, fontSize: tall ? 16 : 15 }}>
            {title}
          </Text>
          <Text variant="caption" tone={image ? undefined : 'secondary'} color={image ? 'rgba(255,255,255,0.82)' : undefined} tabular>
            {sub}
          </Text>
        </View>
      </View>
    </Touchable>
  );
}

function QuickChip({ label, icon, color, count, onPress }: { label: string; icon: IconName; color: string; count?: string; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={count ? `${label}, ${count}` : label}
      onPress={onPress}
      style={{
        height: 40,
        paddingHorizontal: 14,
        borderRadius: 20,
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.border,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
      }}
    >
      <Icon name={icon} size={16} color={color} />
      <Text variant="callout">{label}</Text>
      {count && (
        <Text variant="callout" tone="tertiary" tabular>
          {count}
        </Text>
      )}
    </Touchable>
  );
}
