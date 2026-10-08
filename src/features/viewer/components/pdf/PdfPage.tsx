import { Image } from 'expo-image';
import { memo } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { usePdfPage } from '../../hooks/usePdfPage';
import type { PdfRect } from '../../utils/pdfMatches';
import { PdfHighlights } from './PdfHighlights';

/** Widest page bitmap drawn, in px. */
const MAX_RENDER_WIDTH = 3200;

/** Props for `PdfPage`. */
export interface PdfPageProps {
  path: string;
  /** 0-based page index. */
  page: number;
  count: number;
  /** Drawn size in px; the page renders at device resolution. */
  width: number;
  height: number;
  pixelRatio: number;
  /** Current zoom of the page list; pages are drawn sharper while zoomed. */
  zoom?: number;
  /** Search match boxes on this page. */
  matchRects?: PdfRect[];
  /** Boxes of the current search match, when it is on this page. */
  activeRects?: PdfRect[];
}

/** One white PDF page with a soft shadow, rendered natively when it scrolls into view, with search highlights on top. */
export const PdfPage = memo(function PdfPage({ path, page, count, width, height, pixelRatio, zoom = 1, matchRects, activeRects }: PdfPageProps) {
  const theme = useTheme();
  // Zoomed in, pages are drawn sharper: whole steps of zoom, capped so a page stays a few MB.
  const detail = Math.min(pixelRatio * Math.max(1, Math.ceil(zoom)), 2.5 * Math.max(1, Math.ceil(zoom)));
  const uri = usePdfPage(path, page, Math.min(width * detail, MAX_RENDER_WIDTH));
  return (
    <View accessibilityLabel={`Page ${page + 1} of ${count}`} style={[styles.page, { width, height, backgroundColor: theme.colors.paper }]}>
      {uri ? (
        <Image source={{ uri }} recyclingKey={uri} contentFit="fill" transition={80} style={StyleSheet.absoluteFill} />
      ) : (
        // Still rendering: a spinner on the blank page, so a slow page reads as loading, not empty.
        <View style={styles.pending}>
          {uri === undefined && <ActivityIndicator color={theme.colors.textTertiary} />}
          <Text variant="mono" color={theme.colors.textTertiary} style={styles.number}>
            {page + 1}
          </Text>
        </View>
      )}
      <PdfHighlights width={width} height={height} rects={matchRects} active={activeRects} />
    </View>
  );
});

const styles = StyleSheet.create({
  page: { borderRadius: 4, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', boxShadow: '0 12px 32px rgba(0,0,0,0.5)' },
  pending: { alignItems: 'center', gap: 8 },
  number: { fontSize: 12 },
});
