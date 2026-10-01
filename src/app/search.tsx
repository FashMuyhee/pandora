import { FlashList } from '@shopify/flash-list';
import { router, useLocalSearchParams } from 'expo-router';
import { getPandoraCore, type SearchHit } from 'pandora-core';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Touchable } from '@/components/ui/controls';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { primaryRoot, useStorageAccess, volumeFor, volumeShortName } from '@/features/access/useStorageAccess';
import { EntryThumb } from '@/features/browse/EntryViews';
import { ensureSearchIndex } from '@/features/storage/useStorageScan';
import { joinPath, kindOf } from '@/lib/files';
import { formatBytes } from '@/lib/format';
import { useTheme } from '@/theme';

type FilterKey = 'type' | 'date' | 'size' | 'loc';
const FILTERS: { key: FilterKey; off: string; on: string; icon: IconName }[] = [
  { key: 'type', off: 'Type', on: 'Images, Docs', icon: 'file' },
  { key: 'date', off: 'Any time', on: 'This month', icon: 'grid' },
  { key: 'size', off: 'Any size', on: 'Over 1 MB', icon: 'largeFiles' },
  { key: 'loc', off: 'Everywhere', on: 'This folder', icon: 'folder' },
];

type Group = 'Images' | 'Documents' | 'Folders' | 'Everything else';
const GROUP_ORDER: Group[] = ['Images', 'Documents', 'Folders', 'Everything else'];
const PREVIEW = 5;

/** Flattened result list: a header per group, then its (previewed or expanded) hits. */
type ResultRow =
  | { type: 'group'; key: string; group: Group; count: number; expanded: boolean }
  | { type: 'hit'; key: string; hit: SearchHit };

function groupOf(hit: SearchHit): Group {
  const k = kindOf(hit.entry);
  if (k === 'image') return 'Images';
  if (k === 'pdf' || k === 'sheet' || k === 'doc') return 'Documents';
  if (k === 'folder') return 'Folders';
  return 'Everything else';
}

/** Name search across storage (SearchResults.dc.html), run by the C++ core off the JS thread. */
export default function SearchScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { root: folderRoot, q: initialQuery } = useLocalSearchParams<{ root?: string; q?: string }>();
  const { mode } = useStorageAccess();
  const [q, setQ] = useState(initialQuery ?? '');
  const [on, setOn] = useState<Record<FilterKey, boolean>>({ type: false, date: false, size: false, loc: !!folderRoot });
  const [result, setState] = useState<{ hits: SearchHit[]; truncated: boolean; ms: number; query: string } | null>(null);
  const [expanded, setExpanded] = useState<Partial<Record<Group, boolean>>>({});
  // Searches wait for the name index; after the first launch that is a quick snapshot load.
  const [indexReady, setIndexReady] = useState(false);

  const root = on.loc && folderRoot ? folderRoot : primaryRoot();
  const query = q.trim();
  const state = query && mode === 'all' ? result : null;

  useEffect(() => {
    if (mode !== 'all') return;
    let alive = true;
    ensureSearchIndex(primaryRoot()).finally(() => alive && setIndexReady(true));
    return () => {
      alive = false;
    };
  }, [mode]);

  useEffect(() => {
    if (!query || mode !== 'all' || !indexReady) return;
    let cancelled = false;
    const t = setTimeout(() => {
      const started = Date.now();
      getPandoraCore()
        .searchByName(root, query, { limit: 500 })
        .then((r) => {
          if (!cancelled) setState({ hits: r.hits, truncated: r.truncated, ms: Date.now() - started, query });
        });
    }, 90);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [query, root, mode, indexReady]);

  const groups = useMemo(() => {
    const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime();
    const hits = (state?.hits ?? []).filter((h) => {
      if (on.type && !['Images', 'Documents'].includes(groupOf(h))) return false;
      if (on.date && h.entry.modifiedMs < monthStart) return false;
      if (on.size && (h.entry.kind !== 'file' || h.entry.size < 1e6)) return false;
      return true;
    });
    const map = new Map<Group, SearchHit[]>();
    for (const h of hits) {
      const g = groupOf(h);
      const bucket = map.get(g);
      if (bucket) bucket.push(h);
      else map.set(g, [h]);
    }
    return { total: hits.length, list: GROUP_ORDER.filter((g) => map.has(g)).map((g) => ({ group: g, hits: map.get(g)! })) };
  }, [state, on]);

  const rows = useMemo(() => {
    const out: ResultRow[] = [];
    for (const { group, hits } of groups.list) {
      const all = expanded[group] ?? false;
      out.push({ type: 'group', key: `g:${group}`, group, count: hits.length, expanded: all });
      for (const hit of all ? hits : hits.slice(0, PREVIEW)) out.push({ type: 'hit', key: joinPath(hit.parentPath, hit.entry.name), hit });
    }
    return out;
  }, [groups, expanded]);

  const toggleGroup = useCallback((group: Group) => setExpanded((e) => ({ ...e, [group]: !(e[group] ?? false) })), []);
  // Highlight the query the results were found for, so typing doesn't re-render every row.
  const shownQuery = state?.query ?? '';

  const summary = !query
    ? mode === 'all'
      ? 'Type a name to search your phone'
      : 'Search needs All files access'
    : !indexReady
      ? 'Preparing the search index…'
      : `${state && state.query === query ? groups.total : '…'} ${groups.total === 1 ? 'result' : 'results'} for “${query}”${state?.truncated ? ' (first 500)' : ''}`;

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.ground }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingTop: insets.top + 16, paddingLeft: 8, paddingRight: 20 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close search"
          onPress={() => router.back()}
          style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
        >
          <Icon name="back" size={22} color={theme.colors.text} strokeWidth={1.9} />
        </Pressable>
        <View
          style={{
            flex: 1,
            height: 50,
            borderRadius: 25,
            backgroundColor: theme.colors.control,
            borderWidth: 1,
            borderColor: theme.colors.accent,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            paddingLeft: 16,
            paddingRight: 6,
          }}
        >
          <Icon name="search" size={18} color={theme.colors.textSecondary} strokeWidth={1.9} />
          <TextInput
            autoFocus
            value={q}
            onChangeText={setQ}
            accessibilityLabel="Search files"
            placeholder="Search files"
            placeholderTextColor={theme.colors.textTertiary}
            returnKeyType="search"
            autoCorrect={false}
            autoCapitalize="none"
            cursorColor={theme.colors.accent}
            style={[theme.type.body, { flex: 1, fontSize: 16, color: theme.colors.text, padding: 0 }]}
          />
          {q.length > 0 && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear query"
              onPress={() => setQ('')}
              style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: theme.colors.surfaceRaised, alignItems: 'center', justifyContent: 'center' }}
            >
              <Icon name="close" size={14} color={theme.colors.text} strokeWidth={2.4} />
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 20, paddingTop: 14, paddingBottom: 4 }}>
        {FILTERS.filter((f) => f.key !== 'loc' || folderRoot).map((f) => {
          const active = on[f.key];
          const fg = active ? theme.colors.onPrimary : theme.colors.textSecondary;
          return (
            <Pressable
              key={f.key}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setOn((o) => ({ ...o, [f.key]: !o[f.key] }))}
              style={{
                height: 34,
                paddingHorizontal: 12,
                borderRadius: 17,
                borderWidth: 1,
                borderColor: active ? theme.colors.primary : theme.colors.border,
                backgroundColor: active ? theme.colors.primary : 'transparent',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Icon name={f.icon} size={14} color={fg} strokeWidth={2} />
              <Text variant="callout" color={fg} style={{ fontFamily: active ? theme.type.label.fontFamily : theme.type.callout.fontFamily }}>
                {active ? f.on : f.off}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <FlashList
        data={rows}
        keyExtractor={rowKey}
        getItemType={rowType}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 40 }}
        ListHeaderComponent={
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingTop: 10 }}>
            <Text variant="caption" tone="tertiary" style={{ flex: 1 }}>
              {summary}
            </Text>
            {state && query && (
              <Text variant="mono" tone="tertiary">
                {(state.ms / 1000).toFixed(2)} s
              </Text>
            )}
          </View>
        }
        renderItem={({ item }) =>
          item.type === 'group' ? (
            <GroupHeader group={item.group} count={item.count} expanded={item.expanded} onToggle={toggleGroup} />
          ) : (
            <HitRow hit={item.hit} query={shownQuery} />
          )
        }
        ListFooterComponent={<SearchFooter query={query} noMatches={!!query && !!state && state.query === query && groups.total === 0} />}
      />
    </View>
  );
}

const rowKey = (row: ResultRow) => row.key;
const rowType = (row: ResultRow) => row.type;

function relative(parent: string) {
  const v = volumeFor(parent);
  if (!v) return parent;
  const rest = parent.slice(v.path.length);
  return `${volumeShortName(v)}${rest || ''}`;
}

function openHit(hit: SearchHit) {
  const full = joinPath(hit.parentPath, hit.entry.name);
  const target = hit.entry.kind === 'directory' ? full : hit.parentPath;
  router.navigate({ pathname: '/files/folder', params: { path: target } });
}

const GroupHeader = memo(function GroupHeader({
  group,
  count,
  expanded,
  onToggle,
}: {
  group: Group;
  count: number;
  expanded: boolean;
  onToggle: (group: Group) => void;
}) {
  const theme = useTheme();
  return (
    <View accessibilityRole="header" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 16, paddingBottom: 2 }}>
      <Text variant="callout" style={{ fontFamily: theme.type.label.fontFamily }}>
        {group}{' '}
        <Text variant="mono" tone="tertiary">
          {count}
        </Text>
      </Text>
      {count > PREVIEW && (
        <Pressable accessibilityRole="button" onPress={() => onToggle(group)} style={{ height: 32, justifyContent: 'center' }}>
          <Text variant="callout" color={theme.colors.accent}>
            {expanded ? 'Show less' : `Show all ${count}`}
          </Text>
        </Pressable>
      )}
    </View>
  );
});

function SearchFooter({ query, noMatches }: { query: string; noMatches: boolean }) {
  return (
    <>
      {noMatches && (
        <View style={{ alignItems: 'center', paddingTop: 64, gap: 8 }}>
          <Text variant="title">No matches</Text>
          <Text variant="subhead" tone="secondary" style={{ textAlign: 'center' }}>
            Nothing named “{query}” with these filters. Try removing a filter.
          </Text>
        </View>
      )}
      {!query && (
        <View style={{ alignItems: 'center', paddingTop: 64, gap: 8 }}>
          <Text variant="title">Search your phone</Text>
          <Text variant="subhead" tone="secondary" style={{ textAlign: 'center' }}>
            Names, extensions and folders all work. Try a name or “.pdf”.
          </Text>
        </View>
      )}
    </>
  );
}

const HitRow = memo(function HitRow({ hit, query }: { hit: SearchHit; query: string }) {
  const theme = useTheme();
  const name = hit.entry.name;
  const where = relative(hit.parentPath);
  const i = query ? name.toLowerCase().indexOf(query.toLowerCase()) : -1;
  const full = joinPath(hit.parentPath, name);
  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={`${name}, in ${where}`}
      onPress={() => openHit(hit)}
      style={{ height: 62, flexDirection: 'row', alignItems: 'center', gap: 14, borderBottomWidth: 1, borderBottomColor: theme.colors.separator }}
    >
      <EntryThumb entry={hit.entry} path={full} />
      <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
        <Text variant="body" numberOfLines={1}>
          {i < 0 ? (
            name
          ) : (
            <>
              {name.slice(0, i)}
              <Text variant="body" color={theme.colors.accentInk} style={{ backgroundColor: theme.colors.accentSoft }}>
                {name.slice(i, i + query.length)}
              </Text>
              {name.slice(i + query.length)}
            </>
          )}
        </Text>
        <Text variant="caption" tone="tertiary" numberOfLines={1}>
          {where}
          {hit.entry.kind === 'file' ? ` · ${formatBytes(hit.entry.size)}` : ''}
        </Text>
      </View>
    </Touchable>
  );
});
