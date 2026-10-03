import { FlashList } from '@shopify/flash-list';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { Toast } from '@/components/feedback/Toast';
import { OverlaySlot } from '@/components/layout/OverlaySlot';
import { useCollapsingHeader } from '@/features/browse/hooks/useCollapsingHeader';
import { PinnedChips } from '@/features/category/components/PinnedChips';
import { useStickyChips } from '@/features/category/hooks/useStickyChips';
import { formatBytes, plural } from '@/lib/format';
import { useTheme } from '@/theme';

import { useVaultBrowser } from '../hooks/useVaultBrowser';
import { VaultChips } from './VaultChips';
import { VaultEmptyState } from './VaultEmptyState';
import { VaultHeader } from './VaultHeader';
import { VaultProgress } from './VaultProgress';
import { VaultSelectionBar } from './VaultSelectionBar';
import { VaultTile } from './VaultTile';
import { VaultTopBar } from './VaultTopBar';

const COLUMNS = 3;
const PADDING = 12;
const GAP = 3;

/** The unlocked vault (VaultBrowser artboard): a grid of private files with filters and selection. */
export function VaultBrowser() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const v = useVaultBrowser();
  const collapse = useCollapsingHeader(theme.reduceMotion);
  const sticky = useStickyChips(collapse.scrollY, collapse.titleBottom);
  const tile = Math.floor((width - PADDING * 2 - GAP * (COLUMNS - 1)) / COLUMNS);
  const summary = `${plural(v.counts.all, 'file')} · ${formatBytes(v.bytes)}`;
  const selecting = v.selected.size > 0;
  const chips = <VaultChips value={v.filter} counts={v.counts} onChange={v.setFilter} />;

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.ground }]} onTouchStart={v.touch}>
      <VaultTopBar
        subtitle={summary}
        onImport={v.importFiles}
        onLock={v.lock}
        busy={v.busy}
        titleStyle={collapse.compactTitleStyle}
        dividerStyle={collapse.dividerStyle}
      />
      <FlashList
        data={v.shown}
        numColumns={COLUMNS}
        keyExtractor={(i) => i.id}
        extraData={v.selected}
        renderItem={({ item }) => (
          <View style={styles.cell}>
            <VaultTile item={item} size={tile} selected={v.selected.has(item.id)} selecting={selecting} onPress={v.open} onLongPress={v.toggle} />
          </View>
        )}
        renderScrollComponent={collapse.renderScrollComponent}
        ListHeaderComponent={
          <VaultHeader summary={summary} titleStyle={collapse.largeTitleStyle} onTitleLayout={collapse.onTitleLayout}>
            {chips}
          </VaultHeader>
        }
        ListEmptyComponent={v.items ? <VaultEmptyState filtered={v.counts.all > 0} onImport={v.importFiles} /> : null}
        contentContainerStyle={styles.list}
      />
      <PinnedChips style={sticky.style} pinned={sticky.pinned}>
        {chips}
      </PinnedChips>
      <OverlaySlot>
        {v.progress ? (
          <VaultProgress progress={v.progress} />
        ) : (
          selecting && (
            <VaultSelectionBar
              count={v.selected.size}
              confirming={v.confirming}
              onClear={v.clearSelection}
              onMoveOut={v.moveOut}
              onShare={v.share}
              onDelete={v.remove}
            />
          )
        )}
      </OverlaySlot>
      <OverlaySlot>
        <Toast message={v.toast} />
      </OverlaySlot>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  list: { paddingHorizontal: PADDING, paddingBottom: 140 },
  cell: { paddingBottom: GAP, alignItems: 'center' },
});
