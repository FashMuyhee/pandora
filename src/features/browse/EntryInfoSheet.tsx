import type { TrueSheet } from '@lodev09/react-native-true-sheet';
import type { FileEntry } from 'pandora-core';
import type { RefObject } from 'react';
import { View } from 'react-native';

import { Sheet } from '@/components/sheet/Sheet';
import { Button } from '@/components/ui/controls';
import { Text } from '@/components/ui/Text';
import { extensionOf } from '@/lib/files';
import { formatBytes } from '@/lib/format';
import { useTheme } from '@/theme';

import { EntryThumb } from './EntryViews';

/** Quick file details until the viewers and full Properties screen land (M3). */
export function EntryInfoSheet({ ref, entry, path }: { ref: RefObject<TrueSheet | null>; entry: FileEntry | null; path?: string }) {
  const theme = useTheme();
  const rows: [string, string][] = entry
    ? [
        ['Size', `${formatBytes(entry.size)} (${Math.round(entry.size).toLocaleString('en-US')} bytes)`],
        ['Modified', new Date(entry.modifiedMs).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })],
        ['Type', extensionOf(entry.name).toUpperCase() || 'File'],
        ...(path ? ([['Location', path.slice(0, path.lastIndexOf('/'))]] as [string, string][]) : []),
      ]
    : [];

  return (
    <Sheet ref={ref}>
      {entry && (
        <View style={{ gap: 18 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <EntryThumb entry={entry} path={path} size={52} radius={14} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text variant="headline" numberOfLines={2}>
                {entry.name}
              </Text>
              <Text variant="mono" tone="tertiary">
                {formatBytes(entry.size)}
              </Text>
            </View>
          </View>
          <View style={{ backgroundColor: theme.colors.surface, borderRadius: 20, overflow: 'hidden' }}>
            {rows.map(([label, value], i) => (
              <View
                key={label}
                style={{
                  flexDirection: 'row',
                  gap: 12,
                  paddingHorizontal: 16,
                  paddingVertical: 14,
                  borderBottomWidth: i === rows.length - 1 ? 0 : 1,
                  borderBottomColor: theme.colors.separator,
                }}
              >
                <Text variant="callout" tone="tertiary" style={{ width: 76 }}>
                  {label}
                </Text>
                <Text variant="callout" selectable style={{ flex: 1 }}>
                  {value}
                </Text>
              </View>
            ))}
          </View>
          <Text variant="caption" tone="tertiary">
            Opening files in Pandora&apos;s viewers is coming next.
          </Text>
          <Button label="Done" variant="secondary" onPress={() => ref.current?.dismiss()} />
        </View>
      )}
    </Sheet>
  );
}
