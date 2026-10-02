import type { SearchHit } from 'pandora-core';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Touchable';
import { AppIcon } from '@/features/browse/components/entries/AppIcon';
import { MediaPreview } from '@/features/browse/components/entries/MediaPreview';
import { useEntryPreview } from '@/features/browse/hooks/useEntryPreview';
import { joinPath, kindIcon } from '@/lib/files';
import { timeAgo } from '@/lib/format';
import { useTheme } from '@/theme';

/** Props for `RecentFileCard`. */
export interface RecentFileCardProps {
  hit: SearchHit;
  /** Opens the folder holding the file. */
  onOpen: (hit: SearchHit) => void;
}

/** One card of Home's "Recent" row: picture, video frame or app icon (else a kind icon), name and age. */
export const RecentFileCard = memo(function RecentFileCard({ hit, onOpen }: RecentFileCardProps) {
  const theme = useTheme();
  const { entry } = hit;
  const { kind, show, video, uri, appIcon, fail } = useEntryPreview(entry, joinPath(hit.parentPath, entry.name));
  const tone = theme.colors.kinds[kind];
  return (
    <Touchable accessibilityRole="button" accessibilityLabel={entry.name} onPress={() => onOpen(hit)} style={styles.card}>
      <View
        style={[
          styles.preview,
          { borderRadius: theme.radius.xl },
          show ? { backgroundColor: tone.bg } : { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderWidth: 1 },
        ]}
      >
        {show ? (
          <MediaPreview uri={uri} video={video} badge={36} onError={fail} />
        ) : appIcon ? (
          <AppIcon uri={appIcon} size={56} radius={16} onError={fail} />
        ) : (
          <Icon name={kindIcon[kind]} size={30} color={tone.fg} strokeWidth={1.6} />
        )}
      </View>
      <Text variant="callout" numberOfLines={1}>
        {entry.name}
      </Text>
      <Text variant="micro" tone="tertiary">
        {timeAgo(entry.modifiedMs)}
      </Text>
    </Touchable>
  );
});

const styles = StyleSheet.create({
  card: { flex: 1, flexBasis: 0, minWidth: 0, gap: 4 },
  preview: { height: 110, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
});
