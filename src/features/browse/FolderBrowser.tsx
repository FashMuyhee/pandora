import type { TrueSheet } from '@lodev09/react-native-true-sheet';
import { router, useFocusEffect } from 'expo-router';
import { getPandoraCore, type FileEntry, type ListResult } from 'pandora-core';
import { useCallback, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Chip } from '@/components/ui/controls';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { listSafFolder } from '@/features/access/saf';
import { primaryRoot, volumeFor, volumeShortName } from '@/features/access/useStorageAccess';
import { basename, isRestrictedPath, joinPath, kindOf } from '@/lib/files';
import { formatBytes, formatCount } from '@/lib/format';
import { useSpringRotation } from '@/lib/motion';
import { useTheme } from '@/theme';

import { EntryRow, EntryTile, SectionHeader } from './EntryViews';
import { EntryInfoSheet } from './EntryInfoSheet';
import { NewItemSheet, type NewKind } from './NewItemSheet';
import { EmptyState, ErrorState, LoadingState, RestrictedState } from './FolderStates';
import {
  groupRows,
  isDescending,
  loadViewOptions,
  saveViewOptions,
  SORT_CHIP,
  type Row,
  type ViewOptions,
} from './viewOptions';
import { ViewOptionsSheet } from './ViewOptionsSheet';

export type Location = { kind: 'posix'; path: string } | { kind: 'saf'; uri: string; name: string };

type Filter = 'all' | 'images' | 'docs';
const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'images', label: 'Images' },
  { value: 'docs', label: 'Docs' },
];

interface Props {
  location: Location;
  /** Root folders have no back button. */
  isRoot?: boolean;
  /** Overrides the large title (e.g. "Internal storage" at the root). */
  title?: string;
}

/** Folder screen (Browser.dc.html) for real paths and picker-granted (SAF) folders. */
export function FolderBrowser({ location, isRoot, title }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const key = location.kind === 'posix' ? location.path : location.uri;
  const isPosix = location.kind === 'posix';

  const [{ options, perFolder }, setView] = useState(() => loadViewOptions(key));
  const [result, setResult] = useState<ListResult | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [menuOpen, setMenuOpen] = useState(false);
  const [newKind, setNewKind] = useState<NewKind>('folder');
  const [selected, setSelected] = useState<{ entry: FileEntry; path?: string } | null>(null);
  const [loadedOnce, setLoadedOnce] = useState(false);

  const viewSheet = useRef<TrueSheet>(null);
  const newSheet = useRef<TrueSheet>(null);
  const infoSheet = useRef<TrueSheet>(null);

  const load = useCallback(() => {
    let cancelled = false;
    if (location.kind === 'posix') {
      getPandoraCore()
        .listDirectory(location.path, { includeHidden: options.showHidden, countChildren: true })
        .then((r) => {
          if (cancelled) return;
          setResult(r);
          setLoadedOnce(true);
        });
    } else {
      const r = listSafFolder(location.uri);
      setResult(options.showHidden ? r : { ...r, entries: r.entries.filter((e) => !e.hidden) });
      setLoadedOnce(true);
    }
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- location identity is derived from `key`
  }, [key, options.showHidden]);

  // Reload whenever the folder comes back into view (after creating, or returning from a child).
  useFocusEffect(load);

  const sorted = useMemo(() => {
    if (!result) return [];
    return getPandoraCore().sortEntries(result.entries, options.sort, isDescending(options.sort, options.order), options.foldersFirst);
  }, [result, options.sort, options.order, options.foldersFirst]);

  const filtered = useMemo(() => {
    if (filter === 'all') return sorted;
    return sorted.filter((e) => {
      const k = kindOf(e);
      return filter === 'images' ? k === 'image' : k === 'pdf' || k === 'sheet' || k === 'doc';
    });
  }, [sorted, filter]);

  const rows = useMemo(() => groupRows(filtered, options.group), [filtered, options.group]);
  const totalBytes = useMemo(() => sorted.reduce((sum, e) => sum + (e.kind === 'file' ? e.size : 0), 0), [sorted]);
  const existingNames = useMemo(() => new Set(sorted.map((e) => e.name)), [sorted]);

  // ---- Labels -----------------------------------------------------------------------------
  const folderName = title ?? (location.kind === 'posix' ? basename(location.path) : location.name);
  const crumbs = useMemo(() => breadcrumbs(location), [location]);
  const locationLabel = [...crumbs.map((c) => c.label), folderName].join(' / ');
  const restricted = isPosix && isRestrictedPath(key);
  const failed = result && result.errorCode !== 0;
  const summary = result
    ? `${formatCount(sorted.length)} ${sorted.length === 1 ? 'item' : 'items'}${totalBytes > 0 ? ` · ${formatBytes(totalBytes)}` : ''}`
    : 'Reading folder…';

  const open = (entry: FileEntry) => {
    const childPath = isPosix ? joinPath(key, entry.name) : undefined;
    if (entry.kind === 'directory') {
      if (childPath) router.push({ pathname: '/files/folder', params: { path: childPath } });
      return;
    }
    setSelected({ entry, path: childPath });
    infoSheet.current?.present();
  };

  const applyView = (next: ViewOptions, onlyHere: boolean) => {
    saveViewOptions(key, next, onlyHere);
    setView({ options: next, perFolder: onlyHere });
  };

  const startCreate = (kind: NewKind) => {
    setMenuOpen(false);
    setNewKind(kind);
    newSheet.current?.present();
  };

  // ---- Layout -----------------------------------------------------------------------------
  const columns = options.layout === 'grid' ? 3 : options.layout === 'gallery' ? 2 : 1;
  const items = useMemo(() => chunk(rows, columns), [rows, columns]);
  const dockClearance = insets.bottom + theme.size.dockBottom + theme.size.dockHeight + 32;

  const header = (
    <View>
      <View style={{ paddingTop: 10 }}>
        {crumbs.length > 0 && (
          <View accessibilityRole="toolbar" accessibilityLabel="Path" style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
            {crumbs.map((c) => (
              <View key={c.target ?? c.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Pressable
                  accessibilityRole="link"
                  disabled={!c.target}
                  hitSlop={8}
                  onPress={() => c.target && goToAncestor(c.target)}
                >
                  <Text variant="subhead" tone="tertiary">
                    {c.label}
                  </Text>
                </Pressable>
                <Text variant="subhead" tone="tertiary">
                  /
                </Text>
              </View>
            ))}
            <Text variant="subhead" tone="secondary">
              {folderName}
            </Text>
          </View>
        )}
        <Text variant="largeTitle" accessibilityRole="header" numberOfLines={2} style={{ marginTop: 4 }}>
          {folderName}
        </Text>
        <Text variant="subhead" tone="secondary" tabular style={{ marginTop: 2 }}>
          {summary}
        </Text>
      </View>

      {!restricted && !failed && sorted.length > 0 && (
        <View style={{ flexDirection: 'row', gap: 8, paddingTop: 16, paddingBottom: 6 }}>
          {FILTERS.map((f) => (
            <Chip key={f.value} label={f.label} selected={filter === f.value} onPress={() => setFilter(f.value)} />
          ))}
          <SortChip options={options} onFlip={() => applyView({ ...options, order: options.order === 'a' ? 'b' : 'a' }, perFolder)} />
        </View>
      )}
    </View>
  );

  let body: React.ReactNode = null;
  if (restricted) body = <RestrictedState path={key} />;
  else if (!loadedOnce) body = <LoadingState />;
  else if (failed) body = <ErrorState errorCode={result!.errorCode} message={result!.error} />;
  else if (sorted.length === 0) body = <EmptyState canCreate={isPosix} onCreate={() => startCreate('folder')} />;
  else if (filtered.length === 0)
    body = (
      <Text variant="callout" tone="tertiary" style={{ paddingVertical: 24 }}>
        Nothing here matches this filter.
      </Text>
    );

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.ground }}>
      <TopBar
        showBack={!isRoot}
        onSearch={() => router.push({ pathname: '/search', params: isPosix ? { root: key } : {} })}
        onViewOptions={() => viewSheet.current?.present()}
        onMore={() => router.push('/settings')}
      />

      <FlatList
        key={`cols-${columns}`}
        data={body ? [] : items}
        keyExtractor={(item) => item.key}
        numColumns={1}
        ListHeaderComponent={header}
        ListFooterComponent={body ? <View>{body}</View> : null}
        contentContainerStyle={{ paddingHorizontal: theme.space.gutter, paddingBottom: dockClearance }}
        initialNumToRender={16}
        windowSize={9}
        removeClippedSubviews
        renderItem={({ item, index }) => {
          if (item.type === 'header') return <SectionHeader title={item.title} />;
          const arriveIndex = index < theme.motion.staggerCap ? index : undefined;
          if (columns === 1) {
            const e = item.entries[0]!;
            return <EntryRow entry={e} path={isPosix ? joinPath(key, e.name) : undefined} onPress={() => open(e)} arriveIndex={arriveIndex} />;
          }
          return (
            <View style={{ flexDirection: 'row', marginHorizontal: -6 }}>
              {Array.from({ length: columns }, (_, i) => {
                const e = item.entries[i];
                if (!e) return <View key={i} style={{ flex: 1 }} />;
                return (
                  <EntryTile
                    key={e.name}
                    entry={e}
                    path={isPosix ? joinPath(key, e.name) : undefined}
                    onPress={() => open(e)}
                    gallery={columns === 2}
                    arriveIndex={arriveIndex}
                  />
                );
              })}
            </View>
          );
        }}
      />

      {isPosix && !restricted && !failed && (
        <CreateFab
          open={menuOpen}
          onToggle={() => setMenuOpen((o) => !o)}
          onPick={startCreate}
          bottom={insets.bottom + theme.size.dockBottom}
        />
      )}

      <ViewOptionsSheet
        ref={viewSheet}
        folderName={folderName}
        itemCount={sorted.length}
        options={options}
        perFolder={perFolder}
        onApply={applyView}
      />
      {isPosix && (
        <NewItemSheet
          ref={newSheet}
          parentPath={key}
          locationLabel={locationLabel}
          existingNames={existingNames}
          kind={newKind}
          onKindChange={setNewKind}
          onCreated={() => load()}
        />
      )}
      <EntryInfoSheet ref={infoSheet} entry={selected?.entry ?? null} path={selected?.path} />
    </View>
  );
}

// ---- Pieces ---------------------------------------------------------------------------------

/** Pops back to an ancestor already on the stack (pushing it if it isn't). */
function goToAncestor(path: string) {
  if (path === primaryRoot()) router.dismissTo('/files');
  else router.dismissTo({ pathname: '/files/folder', params: { path } });
}

type Item = { type: 'header'; key: string; title: string } | { type: 'row'; key: string; entries: FileEntry[] };

/** Packs entry rows into rows of `columns`, restarting at each section header. */
function chunk(rows: Row[], columns: number): Item[] {
  const out: Item[] = [];
  let pending: FileEntry[] = [];
  const flush = () => {
    if (pending.length) out.push({ type: 'row', key: `r:${pending[0]!.name}`, entries: pending });
    pending = [];
  };
  for (const r of rows) {
    if (r.type === 'header') {
      flush();
      out.push({ type: 'header', key: r.key, title: r.title });
    } else {
      pending.push(r.entry);
      if (pending.length === columns) flush();
    }
  }
  flush();
  return out;
}

/** Ancestors as tappable crumbs: "Internal / Download" for /storage/emulated/0/Download/X. */
function breadcrumbs(location: Location): { label: string; target?: string }[] {
  if (location.kind === 'saf') return [{ label: 'Picked folders' }];
  const volume = volumeFor(location.path);
  if (!volume || location.path === volume.path) return [];
  const rel = location.path.slice(volume.path.length).split('/').filter(Boolean);
  const crumbs: { label: string; target?: string }[] = [{ label: volumeShortName(volume), target: volume.path }];
  let acc = volume.path;
  for (const part of rel.slice(0, -1)) {
    acc = `${acc}/${part}`;
    crumbs.push({ label: part, target: acc });
  }
  // Keep long paths readable: Internal / … / parent
  return crumbs.length > 3 ? [crumbs[0]!, { label: '…' }, crumbs[crumbs.length - 1]!] : crumbs;
}

function TopBar({
  showBack,
  onSearch,
  onViewOptions,
  onMore,
}: {
  showBack: boolean;
  onSearch: () => void;
  onViewOptions: () => void;
  onMore: () => void;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        paddingTop: insets.top + 16,
        paddingLeft: 8,
        paddingRight: 12,
        height: insets.top + 64,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      {showBack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={() => router.back()}
          style={({ pressed }) => ({ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: pressed ? theme.colors.pressed : 'transparent' })}
        >
          <Icon name="back" size={22} color={theme.colors.text} strokeWidth={1.9} />
        </Pressable>
      ) : (
        <View style={{ width: 44 }} />
      )}
      <View style={{ flexDirection: 'row', gap: 6 }}>
        <RoundButton icon="search" label="Search in folder" onPress={onSearch} />
        <RoundButton icon="viewOptions" label="View options" onPress={onViewOptions} />
        <RoundButton icon="more" label="More" onPress={onMore} strokeWidth={2.6} />
      </View>
    </View>
  );
}

function RoundButton({ icon, label, onPress, strokeWidth = 1.9 }: { icon: IconName; label: string; onPress: () => void; strokeWidth?: number }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: pressed ? theme.colors.surfaceRaised : theme.colors.control,
        alignItems: 'center',
        justifyContent: 'center',
      })}
    >
      <Icon name={icon} size={18} color={theme.colors.text} strokeWidth={strokeWidth} />
    </Pressable>
  );
}

function SortChip({ options, onFlip }: { options: ViewOptions; onFlip: () => void }) {
  const theme = useTheme();
  const desc = isDescending(options.sort, options.order);
  const arrow = useSpringRotation(desc ? 0 : 180, theme.springs.snappy, theme.reduceMotion);
  return (
    <Chip
      label={SORT_CHIP[options.sort]}
      accessibilityLabel={`Sorted by ${SORT_CHIP[options.sort].toLowerCase()}, ${desc ? 'descending' : 'ascending'}. Tap to reverse.`}
      onPress={onFlip}
      icon={
        <Animated.View style={arrow}>
          <Icon name="arrowDown" size={12} color={theme.colors.textSecondary} strokeWidth={2.4} />
        </Animated.View>
      }
    />
  );
}

/** Accent FAB with the Create menu (Browser artboard). */
function CreateFab({ open, onToggle, onPick, bottom }: { open: boolean; onToggle: () => void; onPick: (k: NewKind) => void; bottom: number }) {
  const theme = useTheme();
  const rotate = useSpringRotation(open ? 45 : 0, theme.springs.snappy, theme.reduceMotion);
  const items: { label: string; icon: IconName; color: string; kind: NewKind }[] = [
    { label: 'New folder', icon: 'newFolder', color: theme.colors.kinds.folder.fg, kind: 'folder' },
    { label: 'New text file', icon: 'newFile', color: theme.colors.kinds.doc.fg, kind: 'file' },
  ];
  return (
    <>
      {open && (
        <Pressable accessibilityLabel="Close menu" onPress={onToggle} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} />
      )}
      {open && (
        <Animated.View
          entering={theme.reduceMotion ? FadeIn : FadeIn.duration(160).springify().damping(22).stiffness(420)}
          exiting={FadeOut.duration(120)}
          accessibilityRole="menu"
          style={{
            position: 'absolute',
            right: 20,
            bottom: bottom + 76,
            width: 212,
            padding: 6,
            borderRadius: 24,
            backgroundColor: theme.colors.sheet,
            borderWidth: 1,
            borderColor: theme.colors.dock.border,
            boxShadow: theme.isDark ? '0 16px 40px rgba(0,0,0,0.55)' : '0 16px 40px rgba(10,10,12,0.12)',
          }}
        >
          {items.map((m) => (
            <Pressable
              key={m.label}
              accessibilityRole="menuitem"
              onPress={() => onPick(m.kind)}
              style={({ pressed }) => ({
                height: 48,
                paddingHorizontal: 12,
                borderRadius: 18,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                backgroundColor: pressed ? theme.colors.pressed : 'transparent',
              })}
            >
              <Icon name={m.icon} color={m.color} />
              <Text variant="body">{m.label}</Text>
            </Pressable>
          ))}
        </Animated.View>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={open ? 'Close menu' : 'New'}
        accessibilityState={{ expanded: open }}
        onPress={onToggle}
        style={({ pressed }) => ({
          position: 'absolute',
          right: 20,
          bottom,
          width: 64,
          height: 64,
          borderRadius: 32,
          backgroundColor: theme.colors.accent,
          alignItems: 'center',
          justifyContent: 'center',
          transform: [{ scale: pressed ? 0.96 : 1 }],
          boxShadow: theme.scheme === 'amoled' ? undefined : `0 16px 36px ${theme.colors.accent}59`,
        })}
      >
        <Animated.View style={rotate}>
          <Icon name="plus" size={26} color={theme.colors.onPrimary} strokeWidth={2.2} />
        </Animated.View>
      </Pressable>
    </>
  );
}

