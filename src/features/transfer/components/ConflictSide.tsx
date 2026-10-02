import type { FileEntry } from 'pandora-core';
import { Pressable, StyleSheet, View } from 'react-native';

import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { AppIcon } from '@/features/browse/components/entries/AppIcon';
import { MediaPreview } from '@/features/browse/components/entries/MediaPreview';
import { useEntryPreview } from '@/features/browse/hooks/useEntryPreview';
import { kindIcon } from '@/lib/files';
import { formatBytes, formatDate } from '@/lib/format';
import { useTheme } from '@/theme';

/** Props for `ConflictSide`. */
export interface ConflictSideProps {
  entry: FileEntry;
  path: string;
  /** "In Backups" / "Copying". */
  label: string;
  /** This version is the newer of the two. */
  newer: boolean;
  /** This version stays with the highlighted choice. */
  kept: boolean;
  onPress: () => void;
}

/** One side of the conflict comparison: a large preview, its label, size and date. */
export function ConflictSide({ entry, path, label, newer, kept, onPress }: ConflictSideProps) {
  const theme = useTheme();
  const preview = useEntryPreview(entry, path);
  const tone = theme.colors.kinds[preview.kind];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${entry.kind === 'file' ? formatBytes(entry.size) : 'folder'}, ${formatDate(entry.modifiedMs)}${kept ? ', stays' : ''}`}
      onPress={onPress}
      style={styles.side}
    >
      <View style={[styles.frame, { borderColor: kept ? theme.colors.accent : 'transparent' }]}>
        <View style={[styles.preview, { backgroundColor: tone.bg, opacity: kept ? 1 : 0.55 }]}>
          {preview.show ? (
            <MediaPreview uri={preview.uri} video={preview.video} badge={36} onError={preview.fail} />
          ) : preview.appIcon ? (
            <AppIcon uri={preview.appIcon} size={56} radius={16} onError={preview.fail} />
          ) : (
            <IconWell icon={kindIcon[preview.kind]} size={56} radius={18} iconSize={28} background="transparent" color={tone.fg} />
          )}
        </View>
        {newer && (
          <View style={[styles.badge, { backgroundColor: theme.colors.accent }]}>
            <Text variant="micro" color={theme.colors.onPrimary}>
              Newer
            </Text>
          </View>
        )}
      </View>
      <Text variant="caption" tone="secondary" style={{ fontFamily: theme.type.label.fontFamily }}>
        {label}
      </Text>
      <Text variant="mono" numberOfLines={1}>
        {entry.kind === 'file' ? `${formatBytes(entry.size)} · ` : ''}
        {formatDate(entry.modifiedMs)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  side: { flex: 1, gap: 6 },
  frame: { borderWidth: 2, borderRadius: 21, padding: 3 },
  preview: { height: 130, borderRadius: 18, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', left: 11, top: 11, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
});
