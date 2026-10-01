import { Image } from 'expo-image';
import { StyleSheet } from 'react-native';

import { PlayBadge } from '@/components/ui/PlayBadge';

/** Props for `MediaPreview`. */
export interface MediaPreviewProps {
  /** Image URI, or null while a video frame is still being made. */
  uri: string | null;
  /** Adds the play badge. */
  video: boolean;
  /** Play badge diameter in px. */
  badge: number;
  /** Called when the image can't be decoded, so the caller can fall back to an icon. */
  onError: () => void;
}

/** Picture or video frame filling its box, with a centred play badge for videos. */
export function MediaPreview({ uri, video, badge, onError }: MediaPreviewProps) {
  return (
    <>
      {uri && <Image source={{ uri }} recyclingKey={uri} contentFit="cover" transition={120} onError={onError} style={styles.fill} />}
      {video && <PlayBadge size={badge} style={[styles.badge, { marginTop: -badge / 2 }]} />}
    </>
  );
}

const styles = StyleSheet.create({
  fill: { width: '100%', height: '100%' },
  badge: { position: 'absolute', alignSelf: 'center', top: '50%' },
});
