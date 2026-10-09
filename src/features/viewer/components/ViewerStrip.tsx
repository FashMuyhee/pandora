import { Image } from 'expo-image';
import type { FileEntry } from 'pandora-core';
import { Pressable, StyleSheet, View } from 'react-native';

import { joinPath } from '@/lib/files';

import { VIEWER_COLORS } from '../constants';
import { fileUri } from '@/lib/fileUri';
import { stripWindow } from '../utils/stripWindow';

/** Props for `ViewerStrip`. */
export interface ViewerStripProps {
  folder: string;
  images: FileEntry[];
  index: number;
  onPick: (index: number) => void;
}

/** Row of thumbnails around the current picture; the current one is wider and outlined. */
export function ViewerStrip({ folder, images, index, onPick }: ViewerStripProps) {
  if (images.length < 2) return null;
  return (
    <View style={styles.row}>
      {stripWindow(index, images.length).map((i) => {
        const current = i === index;
        const uri = fileUri(joinPath(folder, images[i]!.name));
        return (
          <Pressable
            key={images[i]!.name}
            accessibilityRole="button"
            accessibilityLabel={`Show ${images[i]!.name}`}
            accessibilityState={{ selected: current }}
            onPress={() => onPick(i)}
            style={[styles.thumb, { width: current ? 60 : 36, borderColor: current ? VIEWER_COLORS.text : 'transparent', opacity: current ? 1 : 0.55 }]}
          >
            <Image source={{ uri }} recyclingKey={uri} contentFit="cover" style={styles.image} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  thumb: { height: 44, borderRadius: 10, borderWidth: 2, overflow: 'hidden' },
  image: { flex: 1 },
});
