import { Group } from '@/components/ui/Group';
import { IconWell } from '@/components/ui/IconWell';
import { ListRow } from '@/components/ui/ListRow';
import { plural } from '@/lib/format';
import { openPickedFolder } from '@/lib/navigation';
import { useTheme } from '@/theme';

import type { GrantedFolder } from '../types';

/** Props for `GrantedFolderList`. */
export interface GrantedFolderListProps {
  folders: GrantedFolder[];
  /** Item counts by URI from `useSafCounts` (-1: access lost). */
  counts: Record<string, number>;
}

/** Tappable list of picker-granted folders with their item counts; opens one in the browser. */
export function GrantedFolderList({ folders, counts }: GrantedFolderListProps) {
  const theme = useTheme();
  if (folders.length === 0) return null;
  return (
    <Group>
      {folders.map((f, i) => {
        const count = counts[f.uri] ?? -1;
        return (
          <ListRow
            key={f.uri}
            title={f.name}
            subtitle={count >= 0 ? plural(count, 'item') : 'Access lost. Pick it again.'}
            leading={<IconWell icon="folder" size={40} radius={12} iconSize={20} background={theme.colors.kinds.folder.bg} color={theme.colors.kinds.folder.fg} />}
            chevron
            minHeight={64}
            last={i === folders.length - 1}
            onPress={() => openPickedFolder(f.uri, f.name)}
          />
        );
      })}
    </Group>
  );
}
