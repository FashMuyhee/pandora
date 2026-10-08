import { getStorageAccess, type PdfDocumentInfo, type PdfSearchResult } from 'pandora-core';
import { useEffect, useMemo, useState } from 'react';

import { basename } from '@/lib/files';
import { formatBytes, plural } from '@/lib/format';

import { openWithOtherApp } from '../services/openFile';
import { rectsByPage, toMatches, type PdfMatch } from '../utils/pdfMatches';

/**
 * State for the PDF viewer (PdfViewer artboard): the document, the page on screen and search.
 *
 * Search steps through individual matches (not pages): "3 of 12" counts matches, and every
 * match is highlighted on its page with the current one outlined. While a search runs the
 * position reads "Searching…" (never a premature "No matches"); a scanned PDF with no text
 * layer says so. A search that is replaced or closed is cancelled natively, so it never holds
 * up page rendering.
 *
 * @param path - Absolute path of the PDF.
 * @param size - File size in bytes, for the subtitle (0 when unknown).
 *
 * @returns `name`, `doc` (null while opening), `loading` (true until the document opened), `subtitle`, `page` / `setPage`, search state
 *   (`searching`, `toggleSearch`, `query`, `setQuery`, `matches`, `hitPages`, `highlights`
 *   (page → match boxes), `activeMatch`, `position`, `step(by)` — returns the match to show)
 *   and `openWith()`.
 */
export function usePdfViewer(path: string, size: number) {
  const [doc, setDoc] = useState<PdfDocumentInfo | null>(null);
  const [page, setPage] = useState(0);

  useEffect(() => {
    let live = true;
    getStorageAccess()
      .pdfInfo(path)
      .then((d) => live && setDoc(d))
      .catch(() => live && setDoc({ pageCount: 0, pageWidths: [], pageHeights: [], searchable: false, error: 'damaged' }));
    return () => {
      live = false;
    };
  }, [path]);

  const [searching, setSearching] = useState(false);
  const [query, setQueryState] = useState('');
  const [found, setFound] = useState<{ query: string } & PdfSearchResult>({ query: '', hits: [], hasText: true });
  const [hitIndex, setHitIndex] = useState(0);

  // Debounced: every page is scanned natively per query.
  const q = query.trim();
  useEffect(() => {
    if (!searching || !q) return;
    let live = true;
    const t = setTimeout(() => {
      getStorageAccess()
        .searchPdf(path, q)
        .then((r) => live && setFound({ query: q, ...r }))
        .catch(() => undefined);
    }, 250);
    return () => {
      live = false;
      clearTimeout(t);
      // A new query, closing search or leaving the PDF: stop the scan so pages render right away.
      getStorageAccess().cancelPdfSearch();
    };
  }, [path, q, searching]);
  // Results only count for the query on screen (an old search may still be landing).
  const settled = searching && !!q && found.query === q;
  const hits = useMemo(() => (settled ? found.hits : []), [settled, found]);

  const matches = useMemo(() => toMatches(hits), [hits]);
  const highlights = useMemo(() => rectsByPage(matches), [matches]);
  const hitPages = useMemo(() => new Set(hits.map((h) => h.page)), [hits]);
  const total = matches.length;
  const current = total ? Math.min(hitIndex, total - 1) : -1;
  const activeMatch: PdfMatch | null = matches[current] ?? null;
  const position = !q ? '' : !settled ? 'Searching…' : total ? `${current + 1} of ${total}` : found.hasText ? 'No matches' : 'No text to search';

  const step = (by: number): PdfMatch | null => {
    if (total === 0) return null;
    const next = (current + by + total) % total;
    setHitIndex(next);
    return matches[next]!;
  };

  const pages = doc?.pageCount ?? 0;
  const subtitle = doc && !doc.error ? `${plural(pages, 'page')}${size > 0 ? ` · ${formatBytes(size)}` : ''}${total ? ` · ${total} found` : ''}` : '';

  return {
    name: basename(path),
    doc,
    loading: doc === null,
    subtitle,
    page,
    setPage,
    searching,
    toggleSearch: () => {
      setSearching((s) => !s);
      setHitIndex(0);
    },
    query,
    setQuery: (q: string) => {
      setQueryState(q);
      setHitIndex(0);
    },
    matches,
    hitPages,
    highlights,
    activeMatch,
    position,
    step,
    openWith: () => openWithOtherApp(path),
  };
}
