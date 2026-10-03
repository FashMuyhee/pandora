import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { SelectionTopBar } from '@/features/browse/components/selection/SelectionTopBar';
import { LAYOUT_COLUMNS } from '@/features/browse/constants';
import { useCollapsingHeader } from '@/features/browse/hooks/useCollapsingHeader';
import { selectionBytes } from '@/features/browse/utils/selection';
import { CategoryFileList } from '@/features/category/components/CategoryFileList';
import { CategoryHeader } from '@/features/category/components/CategoryHeader';
import { CategoryOverlays } from '@/features/category/components/CategoryOverlays';
import { PinnedChips } from '@/features/category/components/PinnedChips';
import { CategoryTopBar } from '@/features/category/components/CategoryTopBar';
import { CategorySourceBar } from '@/features/category/components/CategorySourceBar';
import { CategoryViewSheet } from '@/features/category/components/CategoryViewSheet';
import { COLLECTIONS } from '@/features/category/constants';
import { useCategoryScreen } from '@/features/category/hooks/useCategoryScreen';
import { useStickyChips } from '@/features/category/hooks/useStickyChips';
import { categorySummary } from '@/features/category/utils/summary';
import { tagName } from '@/features/tags/services/tagStore';
import type { CollectionKind } from '@/lib/navigation';
import { useTransitionSettled } from '@/lib/transitions';
import { useTheme } from '@/theme';

/**
 * A collection of files: a category (Home's tiles and chips), Large files, Home's Recent and
 * Favourites, or one tag's files. Chips filter by location or type; view options and long-press actions as in folders.
 */
export default function CategoryScreen() {
  const theme = useTheme();
  const params = useLocalSearchParams<{ kind: CollectionKind; tag?: string }>();
  const kind = params.kind in COLLECTIONS ? params.kind : 'other';
  const copy = kind === 'tagged' ? { ...COLLECTIONS.tagged, title: tagName(params.tag) } : COLLECTIONS[kind];
  const {
    viewSheet,
    actionsSheet,
    deleteSheet,
    destSheet,
    renameSheet,
    batchSheet,
    infoSheet,
    conflictSheet,
    compressSheet,
    extractSheet,
    pickSheet,
    tagsSheet,
    operations,
    ...screen
  } = useCategoryScreen(kind, params.tag);
  const { selection, press } = operations;
  const collapse = useCollapsingHeader(theme.reduceMotion);
  // Sheets mount after the slide lands, keeping the push light.
  const settled = useTransitionSettled();
  const sticky = useStickyChips(collapse.scrollY, collapse.titleBottom);
  const summary = categorySummary(copy.noun, screen.listing, screen.shown, copy.suffix);
  const chips = (
    <CategorySourceBar sources={screen.sources} source={screen.source} onSource={screen.setSource} view={screen.view} onFlipOrder={screen.flipOrder} />
  );

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.ground }}>
      {selection.selecting ? (
        <SelectionTopBar
          count={selection.chosen.length}
          bytes={selectionBytes(selection.chosen.map((i) => i.hit.entry))}
          allSelected={selection.allSelected}
          onExit={selection.exit}
          onToggleAll={selection.toggleAll}
        />
      ) : (
        <CategoryTopBar
          title={copy.title}
          subtitle={summary}
          titleStyle={collapse.compactTitleStyle}
          dividerStyle={collapse.dividerStyle}
          onViewOptions={() => viewSheet.current?.present()}
        />
      )}
      <CategoryFileList
        rows={screen.rows}
        columns={LAYOUT_COLUMNS[screen.view.layout]}
        header={
          <CategoryHeader title={copy.title} subtitle={summary} titleStyle={collapse.largeTitleStyle} onTitleLayout={collapse.onTitleLayout}>
            {chips}
          </CategoryHeader>
        }
        renderScrollComponent={collapse.renderScrollComponent}
        onRemount={collapse.reset}
        onOpen={press.onOpen}
        onLongPress={press.onLongPress}
        selecting={selection.selecting}
        selected={selection.selected}
        bottomInset={selection.selecting ? 120 : 40}
        empty={
          screen.listing ? (
            <Text variant="callout" tone="tertiary" style={{ paddingTop: 24 }}>
              No {copy.noun}s{copy.suffix ?? ''} here.
            </Text>
          ) : undefined
        }
      />
      <PinnedChips style={sticky.style} pinned={sticky.pinned}>
        {chips}
      </PinnedChips>
      <CategoryViewSheet
        ref={viewSheet}
        title={copy.title}
        noun={copy.noun}
        count={screen.shown.files}
        chips={copy.chips}
        view={screen.view}
        onApply={screen.setView}
      />
      {settled && (
        <CategoryOverlays
          operations={operations}
          sheets={{ actionsSheet, deleteSheet, destSheet, renameSheet, batchSheet, infoSheet, conflictSheet, compressSheet, extractSheet, pickSheet, tagsSheet }}
        />
      )}
    </View>
  );
}
