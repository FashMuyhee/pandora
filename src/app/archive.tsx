import { useLocalSearchParams } from 'expo-router';

import { ArchiveBrowser } from '@/features/archives/components/ArchiveBrowser';
import { useReturnToCaller } from '@/features/inbox/hooks/useReturnToCaller';

/**
 * An archive opened like a folder (ArchiveBrowser artboard); `path` is the archive file.
 * `external=1`: opened for another app, so closing returns there.
 */
export default function ArchiveScreen() {
  const { path, external } = useLocalSearchParams<{ path: string; external?: string }>();
  useReturnToCaller(external === '1');
  return <ArchiveBrowser key={path} path={path} />;
}
