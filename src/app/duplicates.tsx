import { View } from 'react-native';

import { Snackbar } from '@/components/feedback/Snackbar';
import { Toast } from '@/components/feedback/Toast';
import { OverlaySlot } from '@/components/layout/OverlaySlot';
import { Text } from '@/components/ui/Text';
import { useCollapsingHeader } from '@/features/browse/hooks/useCollapsingHeader';
import { CategoryHeader } from '@/features/category/components/CategoryHeader';
import { CategoryTopBar } from '@/features/category/components/CategoryTopBar';
import { DuplicateKindChips } from '@/features/duplicates/components/DuplicateKindChips';
import { DuplicateList } from '@/features/duplicates/components/DuplicateList';
import { DuplicateScanStatus } from '@/features/duplicates/components/DuplicateScanStatus';
import { DuplicatesBar } from '@/features/duplicates/components/DuplicatesBar';
import { useDuplicatesScreen } from '@/features/duplicates/hooks/useDuplicatesScreen';
import { duplicatesSummary } from '@/features/duplicates/utils/summary';
import { useTheme } from '@/theme';

/** Duplicates (Duplicates artboard): scan, review groups of identical files, send extra copies to the Trash. */
export default function DuplicatesScreen() {
  const theme = useTheme();
  const d = useDuplicatesScreen();
  const collapse = useCollapsingHeader(theme.reduceMotion);
  const summary = duplicatesSummary(d.snapshot.scan, d.total);
  const showBar = d.groups.length > 0;

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.ground }}>
      <CategoryTopBar title="Duplicates" subtitle={summary} titleStyle={collapse.compactTitleStyle} dividerStyle={collapse.dividerStyle} />
      <DuplicateList
        groups={d.groups}
        keepOf={d.keepOf}
        onKeep={d.keepCopy}
        onToggleKeepAll={d.toggleKeepAll}
        renderScrollComponent={collapse.renderScrollComponent}
        bottomInset={showBar ? 120 : 40}
        header={
          <CategoryHeader title="Duplicates" subtitle={summary} titleStyle={collapse.largeTitleStyle} onTitleLayout={collapse.onTitleLayout}>
            <DuplicateKindChips kinds={d.kinds} kind={d.kind} onKind={d.setKind} />
            <DuplicateScanStatus
              scan={d.snapshot.scan}
              ready={d.ready}
              stale={d.snapshot.stale}
              groups={d.total.groups}
              freed={d.freed}
              onScan={d.scan}
              onCancel={d.cancel}
            />
            {showBar && (
              <Text variant="caption" tone="tertiary" style={{ paddingTop: 14 }}>
                Keeping the best copy: one you can see, the oldest first. Tap a copy to keep it instead.
              </Text>
            )}
          </CategoryHeader>
        }
      />
      <OverlaySlot>{showBar && <DuplicatesBar count={d.drops.paths.length} bytes={d.drops.bytes} busy={d.busy} onTrash={() => void d.trash()} />}</OverlaySlot>
      <OverlaySlot>
        <Toast message={d.feedback.toast} />
      </OverlaySlot>
      <OverlaySlot>
        <Snackbar snackbar={d.feedback.snackbar} onAction={d.feedback.actSnackbar} />
      </OverlaySlot>
    </View>
  );
}
