import { useLocalSearchParams } from 'expo-router';
import type { FileCategory } from 'pandora-core';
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
import { CATEGORY_COPY } from '@/features/category/constants';
import { useCategoryScreen } from '@/features/category/hooks/useCategoryScreen';
import { useStickyChips } from '@/features/category/hooks/useStickyChips';
import { categorySummary } from '@/features/category/utils/summary';
import { useTheme } from '@/theme';

/** Every file of one category (Home's tiles and chips): location filter, view options and long-press actions. */
export default function CategoryScreen() {
  const theme = useTheme();
  const { kind } = useLocalSearchParams<{ kind: FileCategory }>();
  const copy = CATEGORY_COPY[kind] ?? CATEGORY_COPY.other;
  const { viewSheet, actionsSheet, deleteSheet, destSheet, renameSheet, batchSheet, infoSheet, conflictSheet, operations, ...screen } =
    useCategoryScreen(kind);
  const { selection, press } = operations;
  const collapse = useCollapsingHeader(theme.reduceMotion);
  const sticky = useStickyChips(collapse.scrollY, collapse.titleBottom);
  const summary = categorySummary(copy.noun, screen.listing, screen.shown);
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
              No {copy.noun}s here.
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
        view={screen.view}
        onApply={screen.setView}
      />
      <CategoryOverlays
        operations={operations}
        sheets={{ actionsSheet, deleteSheet, destSheet, renameSheet, batchSheet, infoSheet, conflictSheet }}
      />
    </View>
  );
}
