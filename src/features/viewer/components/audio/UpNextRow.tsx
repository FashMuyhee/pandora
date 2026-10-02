import type { FileEntry } from 'pandora-core';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Touchable';
import { joinPath } from '@/lib/files';

import { useAudioInfo } from '../../hooks/useAudioInfo';
import { trackTitle } from '../../utils/audioLabels';
import { formatClock } from '../../utils/mediaTime';
import { AudioArt } from './AudioArt';

/** Props for `UpNextRow`. */
export interface UpNextRowProps {
  folder: string;
  entry: FileEntry;
  index: number;
  onPlay: (index: number) => void;
}

/** One upcoming track: small art, title, artist and length; tapping plays it. */
export const UpNextRow = memo(function UpNextRow({ folder, entry, index, onPlay }: UpNextRowProps) {
  const info = useAudioInfo(joinPath(folder, entry.name));
  const title = trackTitle(info, entry.name);
  return (
    <Touchable accessibilityRole="button" accessibilityLabel={`Play ${title}`} onPress={() => onPlay(index)} style={styles.row}>
      <AudioArt artPath={info?.artPath || undefined} size={44} radius={12} playing />
      <View style={styles.text}>
        <Text variant="body" numberOfLines={1}>
          {title}
        </Text>
        <Text variant="caption" tone="tertiary" numberOfLines={1}>
          {info?.artist || 'Unknown artist'}
        </Text>
      </View>
      <Text variant="mono" tone="secondary">
        {info ? formatClock(info.durationMs / 1000) : ''}
      </Text>
    </Touchable>
  );
});

const styles = StyleSheet.create({
  row: { height: 60, flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 14 },
  text: { flex: 1, minWidth: 0 },
});
