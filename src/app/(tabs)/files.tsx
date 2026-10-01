import type { TrueSheet } from '@lodev09/react-native-true-sheet';
import { Paths } from 'expo-file-system';
import { getPandoraCore, type FileEntry, type ListResult, type SortKey } from 'pandora-core';
import { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { Sheet } from '@/components/sheet/Sheet';
import { Icon } from '@/components/ui/Icon';
import { IconButton } from '@/components/ui/IconButton';
import { ScreenTitle } from '@/components/ui/ScreenTitle';
import { Text } from '@/components/ui/Text';
import { formatBytes, formatDate, uriToPath } from '@/lib/format';
import { useTheme } from '@/theme';

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'name', label: 'Name' },
  { key: 'modified', label: 'Date modified' },
  { key: 'size', label: 'Size' },
  { key: 'kind', label: 'Type' },
];

/**
 * Files tab (Browser.dc.html). M0: lists the app's documents folder through the C++ core
 * (pandora-core → native-core) and re-sorts natively from the View options sheet.
 */
export default function FilesScreen() {
  const theme = useTheme();
  const sheet = useRef<TrueSheet>(null);
  const [path] = useState(() => uriToPath(Paths.document.uri));
  const [result, setResult] = useState<ListResult | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [descending, setDescending] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getPandoraCore()
      .listDirectory(path, { sortKey, descending, foldersFirst: true })
      .then((r) => {
        if (!cancelled) setResult(r);
      });
    return () => {
      cancelled = true;
    };
  }, [path, sortKey, descending]);

  const entries = result?.entries ?? [];

  return (
    <Screen gap={18}>
      <ScreenTitle
        title="Files"
        subtitle={result ? `${entries.length} items · ${path.split('/').slice(-2).join(' / ')}` : 'Loading…'}
        accessory={<IconButton icon="list" accessibilityLabel="View options" onPress={() => sheet.current?.present()} />}
      />

      {result && result.errorCode !== 0 ? (
        <Text variant="callout" color={theme.colors.danger}>
          Couldn't open this folder: {result.error}
        </Text>
      ) : entries.length === 0 && result ? (
        <Text variant="callout" tone="tertiary">
          This folder is empty.
        </Text>
      ) : (
        <View>
          {entries.map((entry) => (
            <EntryRow key={entry.name} entry={entry} />
          ))}
        </View>
      )}

      <Sheet ref={sheet} name="view-options">
        <View style={{ gap: theme.space.lg }}>
          <Text variant="title">View options</Text>
          <Text variant="callout" tone="tertiary">
            Sort by
          </Text>
          <View
            style={{
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderWidth: 1,
              borderRadius: theme.radius.card,
              overflow: 'hidden',
            }}
          >
            {SORTS.map((s, i) => {
              const selected = s.key === sortKey;
              return (
                <Pressable
                  key={s.key}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  onPress={() => setSortKey(s.key)}
                  style={{
                    height: 52,
                    paddingHorizontal: theme.space.lg,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderTopWidth: i === 0 ? 0 : 1,
                    borderTopColor: theme.colors.separator,
                  }}
                >
                  <Text variant="body">{s.label}</Text>
                  {selected && <Icon name="check" size={18} color={theme.colors.accent} strokeWidth={2.4} />}
                </Pressable>
              );
            })}
          </View>
          <Pressable
            accessibilityRole="switch"
            accessibilityState={{ checked: descending }}
            onPress={() => setDescending((d) => !d)}
            style={{
              height: 54,
              borderRadius: 27,
              backgroundColor: theme.colors.surfaceRaised,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text variant="body">{descending ? 'Descending' : 'Ascending'}</Text>
          </Pressable>
        </View>
      </Sheet>
    </Screen>
  );
}

function EntryRow({ entry }: { entry: FileEntry }) {
  const theme = useTheme();
  const isFolder = entry.kind === 'directory';
  const meta = isFolder
    ? formatDate(entry.modifiedMs)
    : `${formatBytes(entry.size)} · ${formatDate(entry.modifiedMs)}`;

  return (
    <View
      style={{
        height: 62,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.separator,
      }}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: theme.radius.md,
          backgroundColor: theme.colors.surfaceRaised,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon
          name={isFolder ? 'folder' : 'document'}
          color={isFolder ? theme.colors.category.folder : theme.colors.category.documents}
        />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="body" numberOfLines={1}>
          {entry.name}
        </Text>
        <Text variant="caption" tone="tertiary" tabular>
          {meta}
        </Text>
      </View>
    </View>
  );
}
