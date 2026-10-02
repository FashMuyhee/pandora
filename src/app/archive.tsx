import { useLocalSearchParams } from 'expo-router';

import { ArchiveBrowser } from '@/features/archives/components/ArchiveBrowser';

/** An archive opened like a folder (ArchiveBrowser artboard); `path` is the archive file. */
export default function ArchiveScreen() {
  const { path } = useLocalSearchParams<{ path: string }>();
  return <ArchiveBrowser key={path} path={path} />;
}
