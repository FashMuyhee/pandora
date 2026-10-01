import { getStorageAccess, type StorageVolumeInfo } from 'pandora-core';
import { useState, type RefObject } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Sheet, type SheetHandle } from '@/components/sheet/Sheet';
import { SheetHeader } from '@/components/sheet/SheetHeader';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { displayPath, volumeFor } from '@/features/access/utils/volumes';
import { basename } from '@/lib/files';
import { formatBytes, plural } from '@/lib/format';
import { keys, readPersisted } from '@/lib/store';
import { useTheme } from '@/theme';

import { useFolderTree } from '../hooks/useFolderTree';
import type { Clipboard } from '../types';
import { destinationProblem } from '../utils/tree';
import { FolderTreeRow } from './FolderTreeRow';
import { RecentDestinations } from './RecentDestinations';
import { VolumeCards } from './VolumeCards';

/** Props for `DestinationSheet`. */
export interface DestinationSheetProps {
  ref: RefObject<SheetHandle | null>;
  /** What's being copied or moved; nothing renders while null. */
  draft: Clipboard | null;
  /** Chosen folder: start the transfer there. */
  onConfirm: (folder: string, name: string) => void;
  /** Put the items on the clipboard and browse instead. */
  onBrowse: () => void;
}

/** Friendly "Internal / Download / Invoices" for a folder. */
const pretty = (path: string) => displayPath(path).replace(/\//g, ' / ');

/** Destination picker (DestinationPicker artboard): recents, volumes and a folder tree. */
export function DestinationSheet({ ref, draft, onConfirm, onBrowse }: DestinationSheetProps) {
  const theme = useTheme();
  const tree = useFolderTree();
  const [volumes, setVolumes] = useState<StorageVolumeInfo[]>([]);
  const [recents, setRecents] = useState<string[]>([]);

  /** Fresh volumes and recents each time; opens on the folder the items came from. */
  const prepare = () => {
    const vols = getStorageAccess().getVolumes();
    setVolumes(vols);
    setRecents(readPersisted<string[]>(keys.recentDestinations, []));
    const from = draft?.fromFolder;
    const volume = (from && volumeFor(from)?.path) || vols.find((v) => v.isPrimary)?.path;
    if (volume && from) void tree.openTo(volume, from);
    else if (volume) tree.setRoot(volume);
  };

  const pickRecent = (folder: string) => {
    const volume = volumeFor(folder)?.path;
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
            title={`${move ? 'Move' : 'Copy'} ${plural(n, 'item')}`}
            subtitle={`${bytes > 0 ? `${formatBytes(bytes)} · ` : ''}from ${pretty(draft.fromFolder)}`}
            monoSubtitle
          />
          <ScrollView style={styles.scroll} contentContainerStyle={styles.content} nestedScrollEnabled>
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
            {tree.rows.map((row) => (
              <FolderTreeRow key={row.path} row={row} selected={row.path === dest} onToggle={tree.toggle} onSelect={tree.select} />
            ))}
          </ScrollView>
          <View style={[styles.footer, { borderTopColor: theme.colors.separator }]}>
            <Text variant="caption" tone={problem ? undefined : 'secondary'} color={problem ? theme.colors.danger : undefined} numberOfLines={1}>
              {problem ?? (dest ? `Into ${pretty(dest)}` : 'Choose a folder')}
            </Text>
            <Button
              label={move ? 'Move here' : 'Copy here'}
              height={56}
              disabled={!dest || !!problem}
              onPress={() => {
                if (!dest) return;
                ref.current?.dismiss();
                onConfirm(dest, basename(dest));
              }}
            />
            <Button
              label="Browse to a folder instead"
              variant="plain"
              height={40}
              onPress={() => {
                ref.current?.dismiss();
                onBrowse();
              }}
            />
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
