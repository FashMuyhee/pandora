import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import type { PdfRect } from '../../utils/pdfMatches';

// Pages are always white paper, whatever the app theme, so the marker colours are fixed.
const MATCH = 'rgba(250, 204, 21, 0.42)';
const ACTIVE = 'rgba(249, 115, 22, 0.5)';
const ACTIVE_BORDER = 'rgba(234, 88, 12, 0.95)';
/** Room around each box so the marker covers ascenders and descenders. */
const PAD = 1.5;

/** Props for `PdfHighlights`. */
export interface PdfHighlightsProps {
  /** Drawn page size in px; boxes are fractions of it. */
  width: number;
  height: number;
  /** Every match box on the page. */
  rects?: PdfRect[];
  /** Boxes of the current match when it is on this page (drawn stronger, on top). */
  active?: PdfRect[];
}

/** Highlighter marks over a PDF page for search matches; the current match is outlined. */
export const PdfHighlights = memo(function PdfHighlights({ width, height, rects, active }: PdfHighlightsProps) {
  if (!rects?.length && !active?.length) return null;
  const box = (r: PdfRect) => ({ left: r.x * width - PAD, top: r.y * height - PAD, width: r.w * width + PAD * 2, height: r.h * height + PAD * 2 });
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {rects?.map((r, i) => <View key={`m${i}`} style={[styles.mark, box(r), { backgroundColor: MATCH }]} />)}
      {active?.map((r, i) => <View key={`a${i}`} style={[styles.mark, styles.active, box(r), { backgroundColor: ACTIVE, borderColor: ACTIVE_BORDER }]} />)}
    </View>
  );
});

const styles = StyleSheet.create({
  mark: { position: 'absolute', borderRadius: 2 },
  active: { borderWidth: 1.5 },
});
