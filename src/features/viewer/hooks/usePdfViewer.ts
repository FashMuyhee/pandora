import { getStorageAccess, type PdfDocumentInfo, type PdfSearchHit } from 'pandora-core';
import { useEffect, useMemo, useState } from 'react';

import { basename } from '@/lib/files';
import { formatBytes, plural } from '@/lib/format';

import { openWithOtherApp } from '../services/openFile';

/**
 * State for the PDF viewer (PdfViewer artboard): the document, the page on screen and search.
 *
 * @param path - Absolute path of the PDF.
 * @param size - File size in bytes, for the subtitle (0 when unknown).
 * @returns `name`, `doc` (null while opening), `subtitle`, `page` / `setPage`, search state
 *   (`searching`, `toggleSearch`, `query`, `setQuery`, `hits`, `hitIndex`, `hitPages`,
 *   `position`, `step(by)` — returns the page to show) and `openWith()`.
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
  const [found, setFound] = useState<{ query: string; hits: PdfSearchHit[] }>({ query: '', hits: [] });
  const [hitIndex, setHitIndex] = useState(0);

  // Debounced: every page is scanned natively per query.
  const q = query.trim();
  useEffect(() => {
    if (!searching || !q) return;
    let live = true;
    const t = setTimeout(() => {
      getStorageAccess()
        .searchPdf(path, q)
        .then((h) => live && setFound({ query: q, hits: h }))
        .catch(() => undefined);
    }, 250);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [path, q, searching]);
  // Results only count for the query on screen (an old search may still be landing).
  const hits = useMemo(() => (searching && q && found.query === q ? found.hits : []), [searching, q, found]);

  const hitPages = useMemo(() => new Set(hits.map((h) => h.page)), [hits]);
  const total = hits.reduce((n, h) => n + h.count, 0);
  const position = query.trim() ? (hits.length ? `${Math.min(hitIndex, hits.length - 1) + 1} of ${hits.length}` : 'No matches') : '';

  const step = (by: number): number | null => {
    if (hits.length === 0) return null;
    const next = (hitIndex + by + hits.length) % hits.length;
    setHitIndex(next);
    return hits[next]!.page;
  };

  const pages = doc?.pageCount ?? 0;
  const subtitle = doc && !doc.error ? `${plural(pages, 'page')}${size > 0 ? ` · ${formatBytes(size)}` : ''}${total ? ` · ${total} found` : ''}` : '';

  return {
    name: basename(path),
    doc,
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
    hits,
    hitIndex,
    hitPages,
    position,
    step,
    openWith: () => openWithOtherApp(path),
  };
}
