import { useLocalSearchParams } from 'expo-router';

import { IncomingFileViewer } from '@/features/inbox/components/IncomingFileViewer';
import { useReturnToCaller } from '@/features/inbox/hooks/useReturnToCaller';
import { FileViewer } from '@/features/viewer/components/FileViewer';

/**
 * Built-in viewer for `?path=` (picture, video, audio, PDF, text or APK), or for `?uri=&name=`
 * when another app sent a file Pandora can't read in place. `external=1`: opened for another
 * app, so closing returns there.
 */
export default function ViewerScreen() {
  const { path, uri, name, external } = useLocalSearchParams<{ path?: string; uri?: string; name?: string; external?: string }>();
  useReturnToCaller(external === '1');
  if (path) return <FileViewer path={path} />;
  return <IncomingFileViewer uri={uri ?? ''} name={name ?? ''} />;
}
