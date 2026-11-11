import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import { FlatList, PixelRatio, StyleSheet, useWindowDimensions, View, type ViewToken } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Toast } from '@/components/feedback/Toast';
import { Text } from '@/components/ui/Text';
import { useHideOnScroll } from '@/lib/useHideOnScroll';
import { useTheme } from '@/theme';

import { usePdfViewer } from '../../hooks/usePdfViewer';
import { useViewerFileActions } from '../../hooks/useViewerFileActions';
import { fileSize } from '../../services/fileInfo';
import type { PdfMatch } from '../../utils/pdfMatches';
import { DocumentTopBar } from '../DocumentTopBar';
import { FindBar } from '../FindBar';
import { RoundToggle } from '../RoundToggle';
import { ViewerLoading } from '../ViewerLoading';
import { ViewerUnavailable } from '../ViewerUnavailable';
import { PdfPage } from './PdfPage';
import { PdfZoom } from './PdfZoom';
import { PdfThumbStrip } from './PdfThumbStrip';

const GAP = 16;

/** PDF viewer (PdfViewer artboard): scrolling pages, page pill, search and a thumbnail strip. */
export function PdfViewer({ path }: { path: string }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height: winH } = useWindowDimensions();
  const winW = width;
  // Pinch zoom of the page list (1 = fitted); pages redraw sharper as it grows.
  const [zoom, setZoom] = useState(1);
  const size = useMemo(() => fileSize(path), [path]);
  const v = usePdfViewer(path, size);
  const f = useViewerFileActions(path);
  const strip = useHideOnScroll();
  const list = useRef<FlatList<number>>(null);
  const doc = v.doc;

  const pageW = width - 40;
  const heights = useMemo(
    () => (doc ? doc.pageWidths.map((w, i) => (w > 0 ? (pageW * doc.pageHeights[i]!) / w : pageW * 1.414)) : []),
    [doc, pageW],
  );
  // One pass: copying the array per page made this quadratic, noticeable on long documents.
  const offsets = useMemo(() => {
    const out = new Array<number>(heights.length);
    for (let i = 0, y = 0; i < heights.length; y += heights[i]! + GAP, i++) out[i] = y;
    return out;
  }, [heights]);

  const goTo = (page: number) => {
    strip.show();
    v.setPage(page);
    list.current?.scrollToIndex({ index: page, animated: true });
  };
  // Lands with the match about a third of the way down the screen, not at the page's top edge.
  const goToMatch = (m: PdfMatch) => {
    strip.show();
    v.setPage(m.page);
    const y = offsets[m.page]! + (m.rects[0]?.y ?? 0) * heights[m.page]! - winH / 3;
    list.current?.scrollToOffset({ offset: Math.max(0, y), animated: true });
  };
  // New results: show the first match (only when results change, not when layout does).
  const { matches } = v;
  const showFirst = useEffectEvent((m: PdfMatch) => goToMatch(m));
  useEffect(() => {
    if (matches[0]) showFirst(matches[0]);
  }, [matches]);
  const { setPage } = v;
  // FlatList needs a stable callback here; `setPage` is a state setter, so this never changes.
  const onViewable = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken<number>[] }) => {
      const first = viewableItems.find((t) => t.isViewable);
      if (first?.index != null) setPage(first.index);
    },
    [setPage],
  );

  const pages = useMemo(() => Array.from({ length: doc?.pageCount ?? 0 }, (_, i) => i), [doc]);
  const unavailable = doc && (doc.error || doc.pageCount === 0);

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.ground, paddingTop: insets.top }]}>
      <DocumentTopBar title={v.name} subtitle={v.subtitle}>
        <RoundToggle icon="share" accessibilityLabel="Share" onPress={f.share} />
        <RoundToggle icon="openWith" accessibilityLabel="Open with" onPress={v.openWith} />
        {doc?.searchable && (
          <RoundToggle icon="search" accessibilityLabel={v.searching ? 'Close search' : 'Search in document'} pressed={v.searching} onPress={v.toggleSearch} />
        )}
        {f.trash && <RoundToggle icon="trash" accessibilityLabel="Move to Trash" onPress={f.trash} destructive />}
      </DocumentTopBar>
      {v.searching && (
        <FindBar
          label="Find in document"
          query={v.query}
          onChange={v.setQuery}
          position={v.position}
          onPrev={() => {
            const m = v.step(-1);
            if (m) goToMatch(m);
          }}
          onNext={() => {
            const m = v.step(1);
            if (m) goToMatch(m);
          }}
        />
      )}

      {v.loading ? (
        <ViewerLoading label="Opening PDF…" />
      ) : unavailable ? (
        <ViewerUnavailable
          title={doc.error === 'password' ? 'This PDF is password-protected' : "Can't open this PDF"}
          message={doc.error === 'password' ? 'Open it in an app that can unlock it.' : 'The file may be damaged or not a PDF.'}
          onOpenWith={v.openWith}
        />
      ) : (
        <>
          <PdfZoom width={winW} height={winH} onZoom={setZoom}>
          <FlatList
            ref={list}
            data={pages}
            keyExtractor={String}
            renderItem={({ item }) => (
              <PdfPage
                path={path}
                page={item}
                count={pages.length}
                width={pageW}
                height={heights[item]!}
                pixelRatio={PixelRatio.get()}
                zoom={zoom}
                matchRects={v.highlights.get(item)}
                activeRects={v.activeMatch?.page === item ? v.activeMatch.rects : undefined}
              />
            )}
            extraData={v.activeMatch ?? v.highlights}
            getItemLayout={(_, i) => ({ length: heights[i]! + GAP, offset: offsets[i]!, index: i })}
            ItemSeparatorComponent={() => <View style={{ height: GAP }} />}
            onViewableItemsChanged={onViewable}
            viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
            {...strip.scrollProps}
            windowSize={5}
            initialNumToRender={2}
            contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 140 }]}
          />
          </PdfZoom>
          {pages.length > 0 && (
            <View pointerEvents="none" style={[styles.pillRow, { bottom: insets.bottom + 132 }]}>
              <View style={[styles.pill, { backgroundColor: theme.colors.sheet, borderColor: theme.colors.dock.border }]}>
                <Text variant="mono" tabular>
                  {v.page + 1}
                  <Text variant="mono" tone="tertiary">
                    {` / ${pages.length}`}
                  </Text>
                </Text>
              </View>
            </View>
          )}
          {pages.length > 1 && <PdfThumbStrip path={path} count={pages.length} page={v.page} hitPages={v.hitPages} onPick={goTo} visible={strip.visible} />}
        </>
      )}
      <Toast message={f.toast} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 12, alignItems: 'center' },
  pillRow: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  pill: { height: 32, paddingHorizontal: 14, borderRadius: 16, borderWidth: 1, justifyContent: 'center' },
});
