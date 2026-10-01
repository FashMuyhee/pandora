import type { FileEntry } from 'pandora-core';
import { useRef, type RefObject } from 'react';
import { View } from 'react-native';

import { Sheet, type SheetHandle } from '@/components/sheet/Sheet';
import { Button, Touchable } from '@/components/ui/controls';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { extensionOf } from '@/lib/files';
import { formatBytes, formatCount } from '@/lib/format';
import { useTheme } from '@/theme';

import { EntryThumb } from './EntryViews';

export interface DetailsTarget {
  entry: FileEntry;
  /** Absolute path, when known (POSIX folders). */
  path?: string;
  /** Where it lives, shown instead of the parent of `path` (e.g. picker folders). */
  location?: string;
  /** What a folder holds, when it has been listed (the folder on screen). */
  contents?: { folders: number; files: number; bytes: number };
}

export interface DetailsAction {
  label: string;
  icon: IconName;
  onPress: () => void;
  /** Trailing note, e.g. the current state of a toggle. */
  hint?: string;
}

/**
 * Details for a file or folder (Properties artboard, condensed) with the actions that have no
 * button on screen. Actions run once the sheet has closed, so they can open another sheet.
 */
export function EntryInfoSheet({
  ref,
  target,
  actions = [],
}: {
  ref: RefObject<SheetHandle | null>;
  target: DetailsTarget | null;
  actions?: DetailsAction[];
}) {
  const theme = useTheme();
  const pending = useRef<(() => void) | null>(null);
  const entry = target?.entry;
  const isFolder = entry?.kind === 'directory';

  const rows: [string, string][] = [];
  if (entry && target) {
    const { contents, path } = target;
    if (isFolder) {
      rows.push(['Kind', 'Folder']);
      if (contents) {
        rows.push(['Contains', `${plural(contents.folders, 'folder')}, ${plural(contents.files, 'file')}`]);
        if (contents.bytes > 0) rows.push(['Size', `${formatBytes(contents.bytes)} in files here`]);
      } else if (entry.childCount >= 0) {
        rows.push(['Contains', plural(entry.childCount, 'item')]);
      }
    } else {
      rows.push(['Kind', extensionOf(entry.name).toUpperCase() || 'File']);
      rows.push(['Size', `${formatBytes(entry.size)} (${Math.round(entry.size).toLocaleString('en-US')} bytes)`]);
    }
    if (entry.modifiedMs > 0) rows.push(['Modified', new Date(entry.modifiedMs).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })]);
    if (entry.hidden) rows.push(['Visibility', 'Hidden']);
    const where = target.location ?? (path ? path.slice(0, path.lastIndexOf('/')) || '/' : undefined);
    if (where) rows.push(['Location', where]);
    if (isFolder && path) rows.push(['Path', path]);
  }

  const subtitle = !entry
    ? ''
    : isFolder
      ? target?.contents
        ? plural(target.contents.folders + target.contents.files, 'item')
        : entry.childCount >= 0
          ? plural(entry.childCount, 'item')
          : 'Folder'
      : formatBytes(entry.size);

  const run = (action: DetailsAction) => {
    pending.current = action.onPress;
    ref.current?.dismiss();
  };

  return (
    <Sheet
      ref={ref}
      onDidDismiss={() => {
        const next = pending.current;
        pending.current = null;
        next?.();
      }}
    >
      {entry && (
        <View style={{ gap: 18 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <EntryThumb entry={entry} path={target?.path} size={52} radius={14} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text variant="headline" numberOfLines={2}>
                {entry.name}
              </Text>
              <Text variant="mono" tone="tertiary">
                {subtitle}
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
                  paddingVertical: 12,
                  borderBottomWidth: i === rows.length - 1 ? 0 : 1,
                  borderBottomColor: theme.colors.separator,
                }}
              >
                <Text variant="callout" tone="tertiary" style={{ width: 80 }}>
                  {label}
                </Text>
                <Text variant="callout" selectable style={{ flex: 1 }}>
                  {value}
                </Text>
              </View>
            ))}
          </View>

          {actions.length > 0 ? (
            <View accessibilityRole="menu" style={{ backgroundColor: theme.colors.surface, borderRadius: 20, overflow: 'hidden' }}>
              {actions.map((a, i) => (
                <Touchable
                  key={a.label}
                  accessibilityRole="menuitem"
                  accessibilityLabel={a.hint ? `${a.label}, ${a.hint}` : a.label}
                  onPress={() => run(a)}
                  style={{
                    height: 52,
                    paddingHorizontal: 16,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 14,
                    borderBottomWidth: i === actions.length - 1 ? 0 : 1,
                    borderBottomColor: theme.colors.separator,
                  }}
                >
                  <Icon name={a.icon} size={20} color={theme.colors.text} />
                  <Text variant="body" style={{ flex: 1 }}>
                    {a.label}
                  </Text>
                  {a.hint ? (
                    <Text variant="callout" tone="tertiary">
                      {a.hint}
                    </Text>
                  ) : (
                    <Icon name="chevronRight" size={16} color={theme.colors.textTertiary} />
                  )}
                </Touchable>
              ))}
            </View>
          ) : (
            <>
              {!isFolder && (
                <Text variant="caption" tone="tertiary">
                  Opening files in Pandora&apos;s viewers is coming next.
                </Text>
              )}
              <Button label="Done" variant="secondary" onPress={() => ref.current?.dismiss()} />
            </>
          )}
        </View>
      )}
    </Sheet>
  );
}

function plural(n: number, noun: string) {
  return `${formatCount(n)} ${noun}${n === 1 ? '' : 's'}`;
}
