import { useLocalSearchParams } from 'expo-router';

import { FileViewer } from '@/features/viewer/components/FileViewer';

/** Built-in viewer for `?path=` (picture, video, audio, PDF, text or APK). */
export default function ViewerScreen() {
  const { path } = useLocalSearchParams<{ path: string }>();
  return <FileViewer path={path} />;
}
