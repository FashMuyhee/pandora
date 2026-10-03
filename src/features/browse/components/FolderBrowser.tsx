import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OverlaySlot } from '@/components/layout/OverlaySlot';
import { primaryRoot } from '@/features/access/utils/volumes';
import { goBackToFolder, openSearch } from '@/lib/navigation';
import { useTransitionSettled } from '@/lib/transitions';
import { useTheme } from '@/theme';

import { LAYOUT_COLUMNS } from '../constants';
import { useCollapsingHeader } from '../hooks/useCollapsingHeader';
import { useFolderBrowser } from '../hooks/useFolderBrowser';
import { useFolderStack } from '../hooks/useFolderStack';
import type { Location } from '../types';
import { CreateFab } from './CreateFab';
import { FolderEntryList } from './FolderEntryList';
import { FolderFilterBar } from './FolderFilterBar';
import { FolderHeader } from './FolderHeader';
import { FolderOverlays } from './FolderOverlays';
import { FolderTopBar } from './FolderTopBar';
import { SelectionTopBar } from './selection/SelectionTopBar';
import { folderBody } from './states/folderBody';

/** Props for `FolderBrowser`. */
export interface FolderBrowserProps {
  location: Location;
  /** Root folders have no back button. */
  isRoot?: boolean;
  /** Overrides the large title (e.g. "Internal storage" at the root). */
  title?: string;
}

/**
 * Folder screen (Browser.dc.html) for real paths and picker-granted (SAF) folders. All state
 * lives in `useFolderBrowser`; this lays out the bars and the list, and `FolderOverlays` draws
 * everything on top.
 */
export function FolderBrowser({ location, isRoot, title }: FolderBrowserProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const stack = useFolderStack();
  // Breadcrumbs jump back within this screen's stack; in Files the volume root has its own route.
  const goToAncestor = (path: string) => goBackToFolder(path, stack, path === primaryRoot());
  const { viewSheet, newSheet, infoSheet, actionsSheet, renameSheet, batchSheet, deleteSheet, conflictSheet, destSheet, compressSheet, extractSheet, pickSheet, tagsSheet, ...browser } =
    useFolderBrowser(location, title);
  const { key, isPosix, posixPath, view, listing, filter, labels, status, create, actions, selection } = browser;
  const columns = LAYOUT_COLUMNS[view.options.layout];
  const canCreate = isPosix && status.readable;
  const collapse = useCollapsingHeader(theme.reduceMotion);
  // The sheets and bars on top aren't needed until something is tapped: mounting them after the
  // slide lands keeps the push itself light.
  const settled = useTransitionSettled();

  const body = folderBody({
    path: key,
    restricted: status.restricted,
    result: listing.result,
    columns,
    total: listing.entries.length,
    shown: listing.filtered.length,
    canCreate: isPosix,
    onCreate: () => create.start('folder'),
  });

  const header = (
    <FolderHeader
      crumbs={labels.crumbs}
      folderName={labels.folderName}
      summary={labels.summary}
      onNavigate={goToAncestor}
      titleStyle={collapse.largeTitleStyle}
      onTitleLayout={collapse.onTitleLayout}
    >
      {status.readable && listing.entries.length > 0 && (
        <FolderFilterBar filter={filter.value} counts={filter.counts} onFilter={filter.set} options={view.options} onFlipOrder={filter.flipOrder} />
      )}
    </FolderHeader>
  );

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.ground }}>
      {selection.selecting ? (
        <SelectionTopBar
          count={selection.count}
          bytes={selection.bytes}
          allSelected={selection.allSelected}
          onExit={selection.exit}
          onToggleAll={selection.toggleAll}
        />
      ) : (
        <FolderTopBar
          showBack={!isRoot}
          title={labels.folderName}
          subtitle={labels.summary}
          titleStyle={collapse.compactTitleStyle}
          dividerStyle={collapse.dividerStyle}
          onSearch={() => openSearch(posixPath ? { root: posixPath } : {})}
          onViewOptions={() => viewSheet.current?.present()}
          onMore={actions.showFolderDetails}
        />
      )}
      <FolderEntryList
        rows={listing.rows}
        columns={columns}
        folderPath={posixPath}
        header={header}
        body={body}
        insetBody={!!listing.result || status.restricted}
        onOpen={actions.openEntry}
        onLongPress={actions.longPressEntry}
        selecting={selection.selecting}
        selected={selection.selected}
        renderScrollComponent={collapse.renderScrollComponent}
        onRemount={collapse.reset}
      />
      <OverlaySlot>
        {canCreate && !selection.selecting && (
          <CreateFab open={create.menuOpen} onToggle={create.toggleMenu} onPick={create.start} bottom={insets.bottom + theme.size.dockBottom} />
        )}
      </OverlaySlot>

      {settled && (
        <FolderOverlays
          browser={browser}
          sheets={{ viewSheet, newSheet, infoSheet, actionsSheet, renameSheet, batchSheet, deleteSheet, conflictSheet, destSheet, compressSheet, extractSheet, pickSheet, tagsSheet }}
        />
      )}
    </View>
  );
}
