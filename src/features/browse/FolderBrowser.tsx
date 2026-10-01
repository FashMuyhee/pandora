import { FlashList } from '@shopify/flash-list';
import { router, useFocusEffect } from 'expo-router';
import { getPandoraCore, type FileEntry, type ListResult } from 'pandora-core';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { SheetHandle } from '@/components/sheet/Sheet';
import { Chip } from '@/components/ui/controls';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { listSafFolder } from '@/features/access/saf';
import { primaryRoot, volumeFor, volumeShortName } from '@/features/access/useStorageAccess';
import { basename, isRestrictedPath, joinPath, kindOf } from '@/lib/files';
import { formatBytes, formatCount } from '@/lib/format';
import { useSpringRotation } from '@/lib/motion';
import { useTransitionSettled } from '@/lib/transitions';
import { useTheme } from '@/theme';

import { EntryRow, EntryTile, SectionHeader } from './EntryViews';
import { EntryInfoSheet, type DetailsAction, type DetailsTarget } from './EntryInfoSheet';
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

/** A listing plus the sort it arrived in (`null`: unsorted, from a picker folder). */
type Listing = { result: ListResult; sortSig: string | null };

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
  /** Picker folders have no path; their details show the folder's name as the location. */
  const safName = location.kind === 'saf' ? location.name : undefined;

  const [{ options, perFolder }, setView] = useState(() => loadViewOptions(key));
  const [listing, setListing] = useState<Listing | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [menuOpen, setMenuOpen] = useState(false);
  const [newKind, setNewKind] = useState<NewKind>('folder');
  // Details sheet subject: a tapped file, a long-pressed entry, or (More) this folder itself.
  const [details, setDetails] = useState<{ target: DetailsTarget; actions: DetailsAction[] } | null>(null);
  // The first listing renders only once the push animation has landed.
  const settled = useTransitionSettled();

  const viewSheet = useRef<SheetHandle>(null);
  const newSheet = useRef<SheetHandle>(null);
  const infoSheet = useRef<SheetHandle>(null);

  const descending = isDescending(options.sort, options.order);
  const sortSig = `${options.sort}:${descending}:${options.foldersFirst}`;
  // Read by `load` at call time, so changing the sort re-sorts in place instead of re-listing.
  const sortRef = useRef({ key: options.sort, descending, foldersFirst: options.foldersFirst, sig: sortSig });
  useEffect(() => {
    sortRef.current = { key: options.sort, descending, foldersFirst: options.foldersFirst, sig: sortSig };
  });
  const showHidden = options.showHidden;

  const load = useCallback(() => {
    let cancelled = false;
    // Keeps the previous listing (and skips a render) when nothing on disk changed.
    const commit = (next: Listing) => setListing((prev) => (prev && sameListing(prev, next) ? prev : next));
    if (isPosix) {
      // The core lists and sorts in one pass off the JS thread.
      const sort = sortRef.current;
      getPandoraCore()
        .listDirectory(key, { includeHidden: showHidden, countChildren: true, sortKey: sort.key, descending: sort.descending, foldersFirst: sort.foldersFirst })
        .then((r) => {
          if (!cancelled) commit({ result: r, sortSig: sort.sig });
        });
    } else {
      listSafFolder(key).then((r) => {
        if (!cancelled) commit({ result: showHidden ? r : { ...r, entries: r.entries.filter((e) => !e.hidden) }, sortSig: null });
      });
    }
    return () => {
      cancelled = true;
    };
  }, [key, isPosix, showHidden]);

  // Reload whenever the folder comes back into view (after creating, or returning from a child).
  useFocusEffect(load);

  const result = settled ? (listing?.result ?? null) : null;
  // Re-sort in the core only when the view's sort differs from the one the listing arrived in.
  const sorted = useMemo(() => {
    if (!settled || !listing) return [];
    if (listing.sortSig === sortSig) return listing.result.entries;
    return getPandoraCore().sortEntries(listing.result.entries, options.sort, descending, options.foldersFirst);
  }, [settled, listing, sortSig, options.sort, descending, options.foldersFirst]);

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

  const open = useCallback(
    (entry: FileEntry) => {
      const childPath = isPosix ? joinPath(key, entry.name) : undefined;
      if (entry.kind === 'directory') {
        if (childPath) router.push({ pathname: '/files/folder', params: { path: childPath } });
        return;
      }
      setDetails({ target: { entry, path: childPath, location: safName }, actions: [] });
      infoSheet.current?.present();
    },
    [isPosix, key, safName],
  );

  const showEntryDetails = useCallback(
    (entry: FileEntry) => {
      const childPath = isPosix ? joinPath(key, entry.name) : undefined;
      const actions: DetailsAction[] = [];
      if (entry.kind === 'directory' && childPath) {
        actions.push(
          { label: 'Open', icon: 'folder', onPress: () => router.push({ pathname: '/files/folder', params: { path: childPath } }) },
          { label: 'Search inside', icon: 'search', onPress: () => router.push({ pathname: '/search', params: { root: childPath } }) },
        );
      }
      setDetails({ target: { entry, path: childPath, location: safName }, actions });
      infoSheet.current?.present();
    },
    [isPosix, key, safName],
  );

  const applyView = (next: ViewOptions, onlyHere: boolean) => {
    saveViewOptions(key, next, onlyHere);
    setView({ options: next, perFolder: onlyHere });
  };

  const startCreate = (kind: NewKind) => {
    setMenuOpen(false);
    setNewKind(kind);
    newSheet.current?.present();
  };

  /** More: this folder's details, plus the actions that have no button on screen. */
  const showFolderDetails = () => {
    let folders = 0;
    for (const e of sorted) if (e.kind === 'directory') folders++;
    const readable = !restricted && !failed;
    const actions: DetailsAction[] = [];
    if (isPosix && readable) {
      actions.push(
        { label: 'New folder', icon: 'newFolder', onPress: () => startCreate('folder') },
        { label: 'New text file', icon: 'newFile', onPress: () => startCreate('file') },
        { label: 'Search in this folder', icon: 'search', onPress: () => router.push({ pathname: '/search', params: { root: key } }) },
      );
    }
    actions.push(
      { label: 'View options', icon: 'viewOptions', onPress: () => viewSheet.current?.present() },
      {
        label: 'Hidden files',
        icon: 'eye',
        hint: showHidden ? 'Shown' : 'Hidden',
        onPress: () => applyView({ ...options, showHidden: !showHidden }, perFolder),
      },
      { label: 'Refresh', icon: 'refresh', onPress: () => load() },
    );
    setDetails({
      target: {
        entry: { name: folderName, kind: 'directory', size: 0, modifiedMs: 0, hidden: folderName.startsWith('.'), isSymlink: false, childCount: sorted.length },
        path: isPosix ? key : undefined,
        // A volume's root has no meaningful parent; name the volume instead.
        location: !isPosix ? 'Picked with the system folder picker' : volumeFor(key)?.path === key ? volumeShortName(volumeFor(key)) : undefined,
        contents: result && !failed ? { folders, files: sorted.length - folders, bytes: totalBytes } : undefined,
      },
      actions,
    });
    infoSheet.current?.present();
  };

  // ---- Layout -----------------------------------------------------------------------------
  const columns = options.layout === 'grid' ? 3 : options.layout === 'gallery' ? 2 : 1;
  const gutter = columns > 1 ? theme.space.gutter - 6 : theme.space.gutter;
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
  else if (!result) body = <LoadingState columns={columns} />;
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
        onMore={showFolderDetails}
      />

      <FlashList
        key={`cols-${columns}`}
        data={body ? EMPTY : rows}
        keyExtractor={rowKey}
        numColumns={columns}
        getItemType={rowType}
        overrideItemLayout={spanHeaders}
        ListHeaderComponent={<View style={{ paddingHorizontal: theme.space.gutter - gutter }}>{header}</View>}
        // The skeleton sits where the rows will, so it skips the inset that lines text up with the title.
        ListFooterComponent={body ? <View style={{ paddingHorizontal: result || restricted ? theme.space.gutter - gutter : 0 }}>{body}</View> : null}
        contentContainerStyle={{ paddingHorizontal: gutter, paddingBottom: dockClearance }}
        renderItem={({ item, index }) => {
          if (item.type === 'header') return <SectionHeader title={item.title} inset={theme.space.gutter - gutter} />;
          const path = isPosix ? joinPath(key, item.entry.name) : undefined;
          const arriveIndex = index < theme.motion.staggerCap ? index : undefined;
          if (columns === 1) return <EntryRow entry={item.entry} path={path} onOpen={open} onLongPress={showEntryDetails} arriveIndex={arriveIndex} />;
          return <EntryTile entry={item.entry} path={path} onOpen={open} onLongPress={showEntryDetails} gallery={columns === 2} arriveIndex={arriveIndex} />;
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
      <EntryInfoSheet ref={infoSheet} target={details?.target ?? null} actions={details?.actions} />
    </View>
  );
}

// ---- Pieces ---------------------------------------------------------------------------------

/** Pops back to an ancestor already on the stack (pushing it if it isn't). */
function goToAncestor(path: string) {
  if (path === primaryRoot()) router.dismissTo('/files');
  else router.dismissTo({ pathname: '/files/folder', params: { path } });
}

const EMPTY: Row[] = [];
const rowKey = (row: Row) => row.key;
const rowType = (row: Row) => row.type;
/** Section headers span every column of the grid. */
const spanHeaders = (layout: { span?: number }, row: Row, _index: number, maxColumns: number) => {
  if (row.type === 'header') layout.span = maxColumns;
};

function sameListing(a: Listing, b: Listing): boolean {
  if (a.sortSig !== b.sortSig || a.result.errorCode !== b.result.errorCode) return false;
  const x = a.result.entries;
  const y = b.result.entries;
  if (x.length !== y.length) return false;
  for (let i = 0; i < x.length; i++) {
    const p = x[i]!;
    const q = y[i]!;
    if (p.name !== q.name || p.size !== q.size || p.modifiedMs !== q.modifiedMs || p.childCount !== q.childCount || p.kind !== q.kind) return false;
  }
  return true;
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
        <RoundButton icon="more" label="Folder details and actions" onPress={onMore} strokeWidth={2.6} />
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

