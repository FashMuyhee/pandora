import type { FileEntry } from 'pandora-core';
import { View } from 'react-native';

import { IconWell } from '@/components/ui/IconWell';
import { kindIcon } from '@/lib/files';
import { useTheme } from '@/theme';

import { useEntryPreview } from '../../hooks/useEntryPreview';
import { AppIcon } from './AppIcon';
import { MediaPreview } from './MediaPreview';

/** Props for `EntryThumb`. */
export interface EntryThumbProps {
  entry: FileEntry;
  /** Absolute path; enables image and video previews. */
  path?: string;
  /** Edge in px (default 42, the Browser artboard row thumb). */
  size?: number;
  radius?: number;
}

/** Square thumbnail: the picture or video frame when there is one, an APK's app icon, else a tinted kind icon. */
export function EntryThumb({ entry, path, size = 42, radius = 12 }: EntryThumbProps) {
  const theme = useTheme();
  const { kind, show, video, uri, appIcon, fail } = useEntryPreview(entry, path);
  const tone = theme.colors.kinds[kind];
  if (show) {
    return (
      <View style={{ width: size, height: size, borderRadius: radius, overflow: 'hidden', backgroundColor: tone.bg }}>
        <MediaPreview uri={uri} video={video} badge={Math.round(size * 0.46)} onError={fail} />
      </View>
    );
  }
  if (appIcon) return <AppIcon uri={appIcon} size={size} radius={radius} onError={fail} />;
  return <IconWell icon={kindIcon[kind]} size={size} radius={radius} background={tone.bg} color={tone.fg} />;
}
