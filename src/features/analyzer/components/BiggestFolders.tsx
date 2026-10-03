import type { FolderSize } from 'pandora-core';

import { Group } from '@/components/ui/Group';
import { Icon } from '@/components/ui/Icon';
import { displayPath, primaryRoot } from '@/features/access/utils/volumes';
import { friendlyLocation } from '@/features/category/utils/sources';
import { basename, dirname } from '@/lib/files';
import { formatCount } from '@/lib/format';
import { openFolder } from '@/lib/navigation';
import { useTheme } from '@/theme';

import { SizeRow } from './SizeRow';

/** Folders apps keep their media in (Android/media/<package>/…): shown by app name. */
const appFolder = (path: string) => path.includes('/Android/media/');

/** The folders where space actually sits, anywhere on the phone; tap one to open it in Files. */
export function BiggestFolders({ folders }: { folders: FolderSize[] }) {
  const theme = useTheme();
  const max = folders[0]?.bytes ?? 1;
  return (
    <Group>
      {folders.map((f, i) => (
        <SizeRow
          key={f.path}
          leading={<Icon name="folder" size={22} color={theme.colors.category.folder} />}
          title={appFolder(f.path) ? friendlyLocation(f.path, primaryRoot()) : basename(f.path)}
          sub={`${appFolder(f.path) ? 'App media' : displayPath(dirname(f.path))} · ${formatCount(f.files)} files`}
          bytes={f.bytes}
          share={f.bytes / max}
          color={theme.colors.category.folder}
          onPress={() => openFolder(f.path)}
          last={i === folders.length - 1}
        />
      ))}
    </Group>
  );
}
