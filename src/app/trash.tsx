import { View } from 'react-native';

import { Snackbar } from '@/components/feedback/Snackbar';
import { Toast } from '@/components/feedback/Toast';
import { EmptyTrashSheet } from '@/features/trash/components/EmptyTrashSheet';
import { TrashEmptyState } from '@/features/trash/components/TrashEmptyState';
import { TrashHeader } from '@/features/trash/components/TrashHeader';
import { TrashList } from '@/features/trash/components/TrashList';
import { TrashSelectionBar } from '@/features/trash/components/TrashSelectionBar';
import { TrashStorageCard } from '@/features/trash/components/TrashStorageCard';
import { useTrashScreen } from '@/features/trash/hooks/useTrashScreen';
import { formatBytes, plural } from '@/lib/format';
import { useTheme } from '@/theme';

/** Trash (Trash artboard): recently deleted items, restore, delete forever and auto-delete. */
export default function TrashScreen() {
  const theme = useTheme();
  const { emptySheet, items, feedback, ...trash } = useTrashScreen();
  const list = items ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.ground }}>
      <TrashList
        items={list}
        selected={trash.selected}
        retentionDays={trash.retentionDays}
        onPress={trash.toggle}
        header={
          <>
            <TrashHeader canSelect={list.length > 0} allSelected={trash.allSelected} onToggleAll={trash.toggleAll} />
            <View style={{ paddingHorizontal: 8 }}>
              <TrashStorageCard
                items={list}
                retentionDays={trash.retentionDays}
                onCycleRetention={trash.cycleRetention}
                onEmpty={() => emptySheet.current?.present()}
              />
            </View>
          </>
        }
        empty={items ? <TrashEmptyState /> : <View />}
      />
      {trash.selecting && (
        <TrashSelectionBar
          count={trash.count}
          bytes={trash.bytes}
          confirming={trash.confirming}
          onRestore={trash.restoreSelected}
          onDelete={trash.deleteSelected}
        />
      )}
      <Toast message={feedback.toast} />
      <Snackbar snackbar={feedback.snackbar} onAction={feedback.actSnackbar} />
      <EmptyTrashSheet
        ref={emptySheet}
        items={list}
        onEmpty={trash.emptyTrash}
        onEmptied={(removed, bytes) => feedback.showToast(`Deleted ${plural(removed, 'item')} forever · ${formatBytes(bytes)} freed`)}
      />
    </View>
  );
}
