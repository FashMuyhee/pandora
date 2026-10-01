import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { primaryRoot } from '@/features/access/utils/volumes';
import { goBackToFolder, openSearch } from '@/lib/navigation';
import { Snackbar } from '@/components/feedback/Snackbar';
import { Toast } from '@/components/feedback/Toast';
import { useTheme } from '@/theme';

import { LAYOUT_COLUMNS } from '../constants';
import { useCollapsingHeader } from '../hooks/useCollapsingHeader';
import { useFolderBrowser } from '../hooks/useFolderBrowser';
import type { Location } from '../types';
import { CreateFab } from './CreateFab';
import { FolderEntryList } from './FolderEntryList';
import { FolderFilterBar } from './FolderFilterBar';
import { FolderHeader } from './FolderHeader';
import { FolderTopBar } from './FolderTopBar';
import { SelectionBar } from './selection/SelectionBar';
import { SelectionTopBar } from './selection/SelectionTopBar';
import { ActionsSheet } from './sheets/ActionsSheet';
import { EntryInfoSheet } from './sheets/EntryInfoSheet';
import { NewItemSheet } from './sheets/NewItemSheet';
import { FileOperationSheets } from './sheets/FileOperationSheets';
import { ViewOptionsSheet } from './sheets/ViewOptionsSheet';
import { folderBody } from './states/folderBody';

/** Props for `FolderBrowser`. */
export interface FolderBrowserProps {
  location: Location;
  /** Root folders have no back button. */
  isRoot?: boolean;
  /** Overrides the large title (e.g. "Internal storage" at the root). */
  title?: string;
}

/** Jumps to a tapped breadcrumb; the volume root is the Files tab's own route. */
const goToAncestor = (path: string) => goBackToFolder(path, path === primaryRoot());

/**
 * Folder screen (Browser.dc.html) for real paths and picker-granted (SAF) folders. All state
 * lives in `useFolderBrowser`; this component only lays it out.
 */
export function FolderBrowser({ location, isRoot, title }: FolderBrowserProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { key, isPosix, posixPath, view, listing, filter, labels, status, create, details, actions, selection, operations, feedback, viewSheet, newSheet, infoSheet, actionsSheet, renameSheet, batchSheet, deleteSheet } = useFolderBrowser(location, title);
  const columns = LAYOUT_COLUMNS[view.options.layout];
  const canCreate = isPosix && status.readable;
  const collapse = useCollapsingHeader(theme.reduceMotion);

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
        <FolderFilterBar filter={filter.value} onFilter={filter.set} options={view.options} onFlipOrder={filter.flipOrder} />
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
      {canCreate && !selection.selecting && (
        <CreateFab open={create.menuOpen} onToggle={create.toggleMenu} onPick={create.start} bottom={insets.bottom + theme.size.dockBottom} />
      )}

      <ViewOptionsSheet
        ref={viewSheet}
        folderName={labels.folderName}
        itemCount={listing.entries.length}
        options={view.options}
        perFolder={view.perFolder}
        onApply={view.apply}
      />
      {posixPath && (
        <NewItemSheet
          ref={newSheet}
          parentPath={posixPath}
          locationLabel={labels.locationLabel}
          existingNames={listing.existingNames}
          kind={create.kind}
          onKindChange={create.setKind}
          onCreated={listing.reload}
        />
      )}
      {selection.selecting && <SelectionBar actions={selection.barActions} />}
      <ActionsSheet ref={actionsSheet} entries={selection.sheetEntries} folderPath={posixPath} handlers={selection.sheetHandlers} />
      {posixPath && (
        <FileOperationSheets
          renameSheet={renameSheet}
          batchSheet={batchSheet}
          deleteSheet={deleteSheet}
          targets={operations.targets}
          folderPath={posixPath}
          folderName={labels.folderName}
          locationLabel={labels.locationLabel}
          existingNames={listing.existingNames}
          onRenamed={operations.onRenamed}
          onBatchRenamed={operations.onBatchRenamed}
          onDeleted={operations.onDeleted}
        />
      )}
      <Toast message={feedback.toast} />
      <Snackbar snackbar={feedback.snackbar} onAction={feedback.actSnackbar} />
      <EntryInfoSheet ref={infoSheet} target={details?.target ?? null} actions={details?.actions} />
    </View>
  );
}
