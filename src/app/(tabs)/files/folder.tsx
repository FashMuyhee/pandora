import { useLocalSearchParams } from 'expo-router';

import { FolderBrowser } from '@/features/browse/components/FolderBrowser';

/** A folder by absolute path (`/files/folder?path=…`) or picker grant (`?uri=…&name=…`). */
export default function FolderScreen() {
  const { path, uri, name } = useLocalSearchParams<{ path?: string; uri?: string; name?: string }>();
  if (uri) return <FolderBrowser location={{ kind: 'saf', uri, name: name ?? 'Folder' }} />;
  return <FolderBrowser location={{ kind: 'posix', path: path ?? '/' }} />;
}
