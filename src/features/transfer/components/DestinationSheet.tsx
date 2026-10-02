import { getStorageAccess, type StorageVolumeInfo } from 'pandora-core';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Sheet, type SheetHandle } from '@/components/sheet/Sheet';
import { SheetHeader } from '@/components/sheet/SheetHeader';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { volumeFor } from '@/features/access/utils/volumes';
import { basename } from '@/lib/files';
import { formatBytes, plural } from '@/lib/format';
import { keys, readPersisted } from '@/lib/store';
import { useTheme } from '@/theme';

import { useFolderTree } from '../hooks/useFolderTree';
import type { Clipboard } from '../types';
import { prettyPath } from '../utils/jobs';
import { destinationProblem } from '../utils/tree';
import { FolderTreeRow, TREE_ROW_HEIGHT } from './FolderTreeRow';
import { RecentDestinations } from './RecentDestinations';
import { VolumeCards } from './VolumeCards';

/** Props for `DestinationSheet`. */
export interface DestinationSheetProps {
  ref: RefObject<SheetHandle | null>;
  /** What's being copied or moved; nothing renders while null. */
  draft: Clipboard | null;
  /** Chosen folder: start the transfer there. */
  onConfirm: (folder: string, name: string) => void;
  /** Put the items on the clipboard and browse instead; the button is hidden when omitted. */
  onBrowse?: () => void;
  /** Wording for other uses of the picker (e.g. "Extract to"); copy/move wording otherwise. */
  labels?: { title: string; confirm: string };
}

/** Destination picker (DestinationPicker artboard): recents, volumes and a folder tree. */
export function DestinationSheet({ ref, draft, onConfirm, onBrowse, labels }: DestinationSheetProps) {
  const theme = useTheme();
  const tree = useFolderTree();
  const [volumes, setVolumes] = useState<StorageVolumeInfo[]>([]);
  const [recents, setRecents] = useState<string[]>([]);
  const scroll = useRef<ScrollView>(null);
  // Where the tree starts inside the scroll content, and whether the next tree update should
  // scroll the selected folder into view (after opening or picking a recent folder).
  const treeTop = useRef(0);
  const reveal = useRef(false);

  useEffect(() => {
    if (!reveal.current || !tree.selected) return;
    const index = tree.rows.findIndex((r) => r.path === tree.selected);
    if (index < 0) return;
    reveal.current = false;
    // Leave a few rows above the selection so its parents stay visible.
    scroll.current?.scrollTo({ y: Math.max(0, treeTop.current + (index - 3) * TREE_ROW_HEIGHT), animated: true });
  }, [tree.rows, tree.selected]);

  /** Fresh volumes and recents each time; opens on the folder the items came from. */
  const prepare = () => {
    // The sheet stays mounted between openings. Without this, the last destination would stay
    // selected (and "Move here" tappable) until the new tree loads.
    tree.reset();
    const vols = getStorageAccess().getVolumes();
    setVolumes(vols);
    setRecents(readPersisted<string[]>(keys.recentDestinations, []));
    const from = draft?.fromFolder;
    const volume = (from && volumeFor(from)?.path) || vols.find((v) => v.isPrimary)?.path;
    reveal.current = true;
    if (volume && from) void tree.openTo(volume, from);
    else if (volume) tree.setRoot(volume);
  };

  const pickRecent = (folder: string) => {
    const volume = volumeFor(folder)?.path;
    reveal.current = true;
    if (volume) void tree.openTo(volume, folder);
  };

  const dest = tree.selected;
  const problem = draft && dest ? destinationProblem(draft, dest) : null;
  const move = draft?.mode === 'move';
  const n = draft?.items.length ?? 0;
  const bytes = draft?.items.reduce((s, i) => s + (i.entry.kind === 'file' ? i.entry.size : 0), 0) ?? 0;

  return (
    <Sheet ref={ref} detents={[0.92]} scrollable onWillPresent={prepare}>
      {draft && (
        <View style={styles.body}>
          <SheetHeader
            title={labels?.title ?? `${move ? 'Move' : 'Copy'} ${plural(n, 'item')}`}
            subtitle={`${bytes > 0 ? `${formatBytes(bytes)} · ` : ''}from ${prettyPath(draft.fromFolder)}`}
            monoSubtitle
          />
          <ScrollView ref={scroll} style={styles.scroll} contentContainerStyle={styles.content} nestedScrollEnabled>
            <RecentDestinations folders={recents} selected={dest} onPick={pickRecent} />
            <VolumeCards volumes={volumes} selected={tree.root} onSelect={tree.setRoot} />
            <View style={styles.foldersHeading}>
              <Text variant="callout" tone="secondary" style={styles.strong}>
                Folders
              </Text>
              <Pressable accessibilityRole="button" onPress={tree.createFolder} style={styles.newFolder}>
                <Icon name="newFolder" size={16} color={theme.colors.accent} />
                <Text variant="callout" color={theme.colors.accent} style={{ fontFamily: theme.type.label.fontFamily }}>
                  New folder
                </Text>
              </Pressable>
            </View>
            <View onLayout={(e) => (treeTop.current = e.nativeEvent.layout.y)}>
              {tree.rows.map((row) => (
                <FolderTreeRow key={row.path} row={row} selected={row.path === dest} onToggle={tree.toggle} onSelect={tree.select} />
              ))}
            </View>
          </ScrollView>
          <View style={[styles.footer, { borderTopColor: theme.colors.separator }]}>
            <Text variant="caption" tone={problem ? undefined : 'secondary'} color={problem ? theme.colors.danger : undefined} numberOfLines={1}>
              {problem ?? (dest ? `Into ${prettyPath(dest)}` : 'Choose a folder')}
            </Text>
            <Button
              label={labels?.confirm ?? (move ? 'Move here' : 'Copy here')}
              height={56}
              disabled={!dest || !!problem}
              onPress={() => {
                if (!dest) return;
                ref.current?.dismiss();
                onConfirm(dest, basename(dest));
              }}
            />
            {onBrowse && (
              <Button
                label="Browse to a folder instead"
                variant="plain"
                height={40}
                onPress={() => {
                  ref.current?.dismiss();
                  onBrowse();
                }}
              />
            )}
          </View>
        </View>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, gap: 14 },
  scroll: { flex: 1 },
  content: { gap: 14, paddingBottom: 8 },
  foldersHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  strong: { fontWeight: '600' },
  newFolder: { height: 36, paddingHorizontal: 10, borderRadius: 18, flexDirection: 'row', alignItems: 'center', gap: 6 },
  footer: { paddingTop: 12, borderTopWidth: 1, gap: 8 },
});
