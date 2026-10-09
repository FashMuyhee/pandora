import { useCloseWhenVaultLocks } from '@/features/vault/hooks/useCloseWhenVaultLocks';
import { useSecureScreen } from '@/features/vault/hooks/useSecureScreen';
import { isVaultCopy } from '@/features/vault/utils/vaultPaths';
import { basename } from '@/lib/files';

import { viewerKindOf } from '../utils/viewerKind';
import { ApkDetails } from './apk/ApkDetails';
import { AudioPlayer } from './audio/AudioPlayer';
import { ImageViewer } from './ImageViewer';
import { PdfViewer } from './pdf/PdfViewer';
import { TextViewer } from './TextViewer';
import { VideoPlayer } from './video/VideoPlayer';

/** Picks the viewer for a file by its type; anything without one shows as text. Vault copies block screenshots. */
export function FileViewer({ path }: { path: string }) {
  useSecureScreen(isVaultCopy(path));
  useCloseWhenVaultLocks(isVaultCopy(path));
  switch (viewerKindOf(basename(path))) {
    case 'image':
      return <ImageViewer path={path} />;
    case 'video':
      return <VideoPlayer path={path} />;
    case 'audio':
      return <AudioPlayer path={path} />;
    case 'pdf':
      return <PdfViewer path={path} />;
    case 'apk':
      return <ApkDetails path={path} />;
    default:
      return <TextViewer path={path} />;
  }
}
