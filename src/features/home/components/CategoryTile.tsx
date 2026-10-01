import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/ui/Icon';
import { IconWell } from '@/components/ui/IconWell';
import { PlayBadge } from '@/components/ui/PlayBadge';
import { Text } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Touchable';
import { useTheme } from '@/theme';

import { useCategoryPreview } from '../hooks/useCategoryPreview';
import { LatestFileChip } from './LatestFileChip';

const WHITE = '#FFFFFF';

/** Props for `CategoryTile`. */
export interface CategoryTileProps {
  title: string;
  /** "1,204 · 3.2 GB", or "—" before the first scan. */
  sub: string;
  icon: IconName;
  /** Icon colour on the plain tile. */
  color: string;
  /** Double height (Photos). */
  tall?: boolean;
  /** Absolute path of an image or video to show behind the labels. */
  preview?: string;
  /** `preview` is a video (uses a JPEG frame and a play badge). */
  video?: boolean;
  /** Absolute path of a file to name on the tile (Documents). */
  latestFile?: string;
  onPress: () => void;
}

/**
 * Home category tile. Photos and Videos show their newest file as a full-bleed thumbnail;
 * Documents names its newest file. Falls back to the plain tile when there is no preview.
 */
export function CategoryTile({ title, sub, icon, color, tall, preview, video = false, latestFile, onPress }: CategoryTileProps) {
  const theme = useTheme();
  const { uri, fail } = useCategoryPreview(preview, video);

  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${sub}`}
      onPress={onPress}
      style={[styles.tile, { height: tall ? 230 : 110, borderRadius: theme.radius.card, backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
    >
      {uri && (
        <>
          <Image source={{ uri }} recyclingKey={uri} contentFit="cover" transition={200} onError={fail} style={StyleSheet.absoluteFill} accessible={false} />
          <LinearGradient colors={['rgba(0,0,0,0.28)', 'rgba(0,0,0,0)', 'rgba(0,0,0,0.62)']} locations={[0, 0.4, 1]} style={StyleSheet.absoluteFill} />
        </>
      )}
      <View style={styles.content}>
        <View style={styles.top}>
          {uri ? (
            <IconWell icon={icon} size={tall ? 40 : 34} radius={20} iconSize={tall ? 20 : 17} background="rgba(0,0,0,0.32)" color={WHITE} />
          ) : (
            <Icon name={icon} size={tall ? 28 : 24} color={color} />
          )}
          {uri && video && <PlayBadge size={26} variant="light" />}
          {!uri && latestFile && <LatestFileChip path={latestFile} />}
        </View>
        <View>
          <Text variant="body" color={uri ? WHITE : undefined} style={{ fontFamily: theme.type.label.fontFamily, fontSize: tall ? 16 : 15 }}>
            {title}
          </Text>
          <Text variant="caption" tone={uri ? undefined : 'secondary'} color={uri ? 'rgba(255,255,255,0.82)' : undefined} tabular>
            {sub}
          </Text>
        </View>
      </View>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  tile: { flex: 1, borderWidth: 1, overflow: 'hidden' },
  content: { flex: 1, padding: 14, justifyContent: 'space-between' },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
});
