import type { FileEntry } from 'pandora-core';
import { useState } from 'react';

import { readFilesSettings } from '@/features/settings/services/filesSettings';
import { kindOf, type FileKind } from '@/lib/files';
import { hasApkIcon, useApkIcon } from '@/lib/apkIcons';
import { useVideoThumb } from '@/lib/videoThumbs';
import { fileUri } from '@/lib/fileUri';

/** What to draw for an entry's thumbnail. */
export interface EntryPreview {
  kind: FileKind;
  /** True when a picture or video frame should be shown instead of the icon. */
  show: boolean;
  video: boolean;
  /** Image URI; null while a video frame is still being made. */
  uri: string | null;
  /** `file://` URI of an APK's app icon, drawn instead of the kind icon; null otherwise. */
  appIcon: string | null;
  /** Call when the image fails to decode, to fall back to the icon. */
  fail: () => void;
}

/**
 * Decides how an entry previews: images load straight from the file; videos use a JPEG the
 * native layer extracts, so long recordings never get decoded on the UI path. APKs show their
 * app icon, also drawn and cached natively.
 *
 * @param entry - The listed entry.
 * @param path - Its absolute path; without one (picker folders) only icons are shown.
 * @returns The preview decision (see `EntryPreview`).
 */
export function useEntryPreview(entry: FileEntry, path: string | undefined): EntryPreview {
  const kind = kindOf(entry);
  const video = kind === 'video';
  // Read per render (cached in memory); the setting applies as rows redraw.
  const videoThumbs = readFilesSettings().videoThumbs;
  const [failed, setFailed] = useState<string | null>(null);
  const thumb = useVideoThumb(video && videoThumbs ? path : undefined);
  const apk = kind === 'apk' && hasApkIcon(entry.name);
  const appIcon = useApkIcon(apk ? path : undefined);

  const show = !!path && (kind === 'image' || (video && videoThumbs)) && failed !== path && !thumb.failed;
  const uri = !show ? null : video ? thumb.uri : fileUri(path);
  return {
    kind,
    show,
    video,
    uri,
    appIcon: appIcon && failed !== path ? appIcon : null,
    fail: () => setFailed(path ?? null),
  };
}
