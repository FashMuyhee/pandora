import { useEffect, useRef } from 'react';
import { FlashList } from '@shopify/flash-list';
import { StyleSheet, View } from 'react-native';

import { Toast } from '@/components/feedback/Toast';
import { OverlaySlot } from '@/components/layout/OverlaySlot';
import type { SheetHandle } from '@/components/sheet/Sheet';
import { Text } from '@/components/ui/Text';
import { useCollapsingHeader } from '@/features/browse/hooks/useCollapsingHeader';
import { PinnedChips } from '@/features/category/components/PinnedChips';
import { useStickyChips } from '@/features/category/hooks/useStickyChips';
import { basename } from '@/lib/files';
import { goBack } from '@/lib/navigation';
import { useTheme } from '@/theme';

import { useArchiveBrowser } from '../hooks/useArchiveBrowser';
import { ArchiveChips } from './ArchiveChips';
import { ArchiveEntryRow } from './ArchiveEntryRow';
import { ArchiveExtractBar } from './ArchiveExtractBar';
import { ArchiveHeader } from './ArchiveHeader';
import { ArchivePasswordSheet } from './ArchivePasswordSheet';
import { ArchiveSheets } from './ArchiveSheets';
import { ArchiveTopBar } from './ArchiveTopBar';

/** Archive browser (ArchiveBrowser artboard): folders inside an archive, selection and extraction. */
export function ArchiveBrowser({ path }: { path: string }) {
  const theme = useTheme();
  const a = useArchiveBrowser(path);
  const passwordSheet = useRef<SheetHandle>(null);
  const ok = a.info?.status === 'ok';
  const collapse = useCollapsingHeader(theme.reduceMotion);
  const sticky = useStickyChips(collapse.scrollY, collapse.titleBottom);
  const chips = a.chip ? <ArchiveChips chip={a.chip} selectedCount={a.selected.size} /> : null;

  // A locked archive asks for its password as soon as it has been read.
  useEffect(() => {
    if (a.locked) passwordSheet.current?.present();
  }, [a.locked]);

  const up = () => (a.dir ? a.openFolder(a.crumbs.at(-2)?.path ?? '') : goBack());
  const empty = !a.info ? 'Reading the archive…' : a.locked ? 'Locked' : !ok ? "This archive can't be read" : 'Nothing in here';

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.ground }]}>
      <ArchiveTopBar
        onBack={up}
        title={a.title}
        subtitle={a.summary}
        titleStyle={collapse.compactTitleStyle}
        dividerStyle={collapse.dividerStyle}
        allSelected={a.allSelected}
        onToggleAll={ok && a.rows.length > 0 ? a.toggleAll : undefined}
      />
      <FlashList
        data={a.rows}
        keyExtractor={(n) => n.path}
        renderItem={({ item }) => <ArchiveEntryRow node={item} selected={a.selected.has(item.path)} onOpen={(n) => a.openFolder(n.path)} onToggle={a.toggle} />}
        renderScrollComponent={collapse.renderScrollComponent}
        ListHeaderComponent={
          <ArchiveHeader
            archiveName={basename(path)}
            crumbs={a.crumbs}
            onCrumb={a.openFolder}
            title={a.title}
            summary={a.summary}
            titleStyle={collapse.largeTitleStyle}
            onTitleLayout={collapse.onTitleLayout}
          >
            {chips}
          </ArchiveHeader>
        }
        ListEmptyComponent={
          <Text variant="callout" tone="tertiary" style={styles.empty}>
            {empty}
          </Text>
        }
        contentContainerStyle={styles.list}
      />
      {chips && (
        <PinnedChips style={sticky.style} pinned={sticky.pinned}>
          {chips}
        </PinnedChips>
      )}
      <OverlaySlot>
        {ok && <ArchiveExtractBar count={a.selected.size} bytes={a.selectedSize.bytes} onExtractAll={a.extractAll} onExtractSelected={a.extractSelected} />}
      </OverlaySlot>
      <ArchivePasswordSheet ref={passwordSheet} path={path} locked={a.info} onOpen={a.unlocked} onCancel={goBack} />
      <ArchiveSheets compressSheet={a.archives.compressSheet} extractSheet={a.archives.extractSheet} pickSheet={a.archives.pickSheet} state={a.archives.state} />
      <OverlaySlot>
        <Toast message={a.toast} />
      </OverlaySlot>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  list: { paddingHorizontal: 12, paddingBottom: 140 },
  empty: { paddingHorizontal: 8, paddingTop: 24 },
});
