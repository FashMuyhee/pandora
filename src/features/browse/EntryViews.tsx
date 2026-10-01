import { Image } from 'expo-image';
import type { FileEntry } from 'pandora-core';
import { memo } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Touchable } from '@/components/ui/controls';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { entryMeta, kindIcon, kindOf } from '@/lib/files';
import { useTheme } from '@/theme';

interface EntryProps {
  entry: FileEntry;
  /** Absolute path for file:// thumbnails; omitted for picker (SAF) folders. */
  path?: string;
  /** Stable handler shared by every row, so recycled rows don't re-render on parent updates. */
  onOpen: (entry: FileEntry) => void;
  onLongPress?: (entry: FileEntry) => void;
  /** Position among the first visible rows, for the staggered "arrive" motion. */
  arriveIndex?: number;
}

function arrive(index: number | undefined, reduce: boolean, stagger: number, cap: number) {
  if (reduce || index === undefined || index >= cap) return undefined;
  return FadeInDown.delay(index * stagger).springify().damping(26).stiffness(170);
}

/** Thumbnail for images, otherwise a tinted icon well (Browser artboard, 42 px). */
export function EntryThumb({ entry, path, size = 42, radius = 12 }: { entry: FileEntry; path?: string; size?: number; radius?: number }) {
  const theme = useTheme();
  const kind = kindOf(entry);
  if (kind === 'image' && path) {
    return (
      <Image
        source={{ uri: `file://${path}` }}
        recyclingKey={path}
        contentFit="cover"
        transition={120}
        style={{ width: size, height: size, borderRadius: radius, backgroundColor: theme.colors.kinds.image.bg }}
      />
    );
  }
  const tone = theme.colors.kinds[kind];
  return (
    <View style={{ width: size, height: size, borderRadius: radius, backgroundColor: tone.bg, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={kindIcon[kind]} size={Math.round(size * 0.48)} color={tone.fg} />
    </View>
  );
}

/** 62 px list row (48 px when compact). */
export const EntryRow = memo(function EntryRow({ entry, path, onOpen, onLongPress, arriveIndex }: EntryProps) {
  const theme = useTheme();
  const compact = theme.density === 'compact';
  return (
    <Animated.View entering={arrive(arriveIndex, theme.reduceMotion, theme.motion.stagger, theme.motion.staggerCap)}>
      <Touchable
        accessibilityRole="button"
        accessibilityLabel={`${entry.name}, ${entryMeta(entry)}`}
        accessibilityHint={entry.kind === 'directory' ? 'Opens the folder' : undefined}
        onPress={() => onOpen(entry)}
        onLongPress={onLongPress && (() => onLongPress(entry))}
        style={{
          height: compact ? 48 : 62,
          marginHorizontal: -8,
          paddingHorizontal: 8,
          borderRadius: 14,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <EntryThumb entry={entry} path={path} size={compact ? 34 : 42} />
        <View style={{ flex: 1, minWidth: 0, gap: 3, alignSelf: 'stretch', justifyContent: 'center', borderBottomWidth: 1, borderBottomColor: theme.colors.separator }}>
          <Text variant="body" numberOfLines={1}>
            {entry.name}
          </Text>
          <Text variant="caption" tone="tertiary" tabular numberOfLines={1}>
            {entryMeta(entry)}
          </Text>
        </View>
      </Touchable>
    </Animated.View>
  );
});

/** Grid (3 columns) and Gallery (2 columns, larger thumbs) tiles. */
export const EntryTile = memo(function EntryTile({ entry, path, onOpen, onLongPress, arriveIndex, gallery }: EntryProps & { gallery?: boolean }) {
  const theme = useTheme();
  return (
    <Animated.View
      style={{ flex: 1 }}
      entering={arrive(arriveIndex, theme.reduceMotion, theme.motion.stagger, theme.motion.staggerCap)}
    >
      <Touchable
        accessibilityRole="button"
        accessibilityLabel={`${entry.name}, ${entryMeta(entry)}`}
        onPress={() => onOpen(entry)}
        onLongPress={onLongPress && (() => onLongPress(entry))}
        style={{ borderRadius: 18, padding: 6, gap: 8 }}
      >
        <View
          style={{
            aspectRatio: 1,
            borderRadius: 16,
            overflow: 'hidden',
            backgroundColor: theme.colors.surface,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {kindOf(entry) === 'image' && path ? (
            <Image
              source={{ uri: `file://${path}` }}
              recyclingKey={path}
              contentFit="cover"
              transition={120}
              style={{ width: '100%', height: '100%' }}
            />
          ) : (
            <EntryThumb entry={entry} path={path} size={gallery ? 72 : 52} radius={gallery ? 20 : 16} />
          )}
        </View>
        <View style={{ gap: 1, paddingHorizontal: 2 }}>
          <Text variant="callout" numberOfLines={1}>
            {entry.name}
          </Text>
          <Text variant="micro" tone="tertiary" numberOfLines={1} tabular>
            {entryMeta(entry)}
          </Text>
        </View>
      </Touchable>
    </Animated.View>
  );
});

export function SectionHeader({ title, inset = 0 }: { title: string; inset?: number }) {
  return (
    <Text variant="callout" tone="tertiary" accessibilityRole="header" style={{ paddingTop: 18, paddingBottom: 6, paddingHorizontal: inset }}>
      {title}
    </Text>
  );
}
