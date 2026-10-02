import { useLocalSearchParams } from 'expo-router';

import { FolderBrowser } from '@/features/browse/components/FolderBrowser';
import { FolderStackContext } from '@/features/browse/hooks/useFolderStack';

/**
 * A folder opened from outside the Files tab (Home, Search): `/folder?path=…`. It stacks above
 * the tabs, so Back returns to where it was opened from.
 */
export default function RootFolderScreen() {
  const { path } = useLocalSearchParams<{ path: string }>();
  return (
    <FolderStackContext value="root">
      <FolderBrowser location={{ kind: 'posix', path: path ?? '/' }} />
    </FolderStackContext>
  );
}
