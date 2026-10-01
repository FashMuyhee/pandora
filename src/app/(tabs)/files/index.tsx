import { GrantedFoldersView } from '@/features/access/components/GrantedFoldersView';
import { useStorageAccess } from '@/features/access/hooks/useStorageAccess';
import { primaryRoot } from '@/features/access/utils/volumes';
import { FolderBrowser } from '@/features/browse/components/FolderBrowser';

/**
 * Files tab root. With All files access it browses internal storage; otherwise it lists the
 * picker-granted folders (or asks for access).
 */
export default function FilesRoot() {
  const { mode } = useStorageAccess();
  if (mode === 'all') return <FolderBrowser location={{ kind: 'posix', path: primaryRoot() }} isRoot title="Internal storage" />;
  return <GrantedFoldersView />;
}
