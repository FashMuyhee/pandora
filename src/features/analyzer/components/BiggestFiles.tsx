import type { SearchHit } from 'pandora-core';

import { Group } from '@/components/ui/Group';
import { Icon } from '@/components/ui/Icon';
import { openFile } from '@/features/viewer/services/openFile';
import { displayPath } from '@/features/access/utils/volumes';
import { kindIcon, kindOf } from '@/lib/files';
import { useTheme } from '@/theme';

import { SizeRow } from './SizeRow';

/** The biggest files on the phone; tap one to open it. */
export function BiggestFiles({ files }: { files: SearchHit[] }) {
  const theme = useTheme();
  const max = files[0]?.entry.size ?? 1;
  return (
    <Group>
      {files.map((h, i) => {
        const kind = kindOf(h.entry);
        const tone = theme.colors.kinds[kind];
        return (
          <SizeRow
            key={`${h.parentPath}/${h.entry.name}`}
            leading={<Icon name={kindIcon[kind]} size={22} color={tone.fg} />}
            title={h.entry.name}
            sub={displayPath(h.parentPath)}
            bytes={h.entry.size}
            share={h.entry.size / max}
            color={tone.fg}
            onPress={() => openFile(`${h.parentPath}/${h.entry.name}`)}
            last={i === files.length - 1}
          />
        );
      })}
    </Group>
  );
}
