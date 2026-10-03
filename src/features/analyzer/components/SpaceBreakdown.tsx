import type { FileCategory } from 'pandora-core';
import { View } from 'react-native';

import { Group } from '@/components/ui/Group';
import { formatCount } from '@/lib/format';
import { openCollection } from '@/lib/navigation';
import { useTheme } from '@/theme';

import type { BreakdownRow } from '../utils/breakdown';
import { SizeRow } from './SizeRow';

/** What's using space, by type: tap one to see its files. */
export function SpaceBreakdown({ rows }: { rows: BreakdownRow[] }) {
  const theme = useTheme();
  const max = rows[0]?.bytes ?? 1;
  const colorOf = (key: BreakdownRow['key']) => (key === 'system' ? theme.colors.textTertiary : theme.colors.category[key]);
  return (
    <Group>
      {rows.map((r, i) => (
        <SizeRow
          key={r.key}
          leading={<View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colorOf(r.key) }} />}
          title={r.label}
          sub={r.files >= 0 ? `${formatCount(r.files)} files` : 'Not visible to file managers'}
          bytes={r.bytes}
          share={r.bytes / max}
          color={colorOf(r.key)}
          onPress={r.key === 'system' ? undefined : () => openCollection(r.key as FileCategory)}
          last={i === rows.length - 1}
        />
      ))}
    </Group>
  );
}
