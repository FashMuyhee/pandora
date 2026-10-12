import { useEffect, useMemo, useState } from 'react';

import { basename } from '@/lib/files';

import { openWithOtherApp } from '../services/openFile';
import { readTextFile, saveTextFile, type TextLoad } from '../services/textFile';
import { isCode, isMarkdownFile, languageOf } from '../utils/textLanguage';
import { findInLines, parseText, textSummary, withLineEnding } from '../utils/textDocument';

/**
 * State for the text / code viewer (TextViewer artboard): load, wrap, find, current line, edit
 * and save.
 *
 * @param path - Absolute path of the file.
 * @returns Document state (`load`, `lines`, `language`, `code`, `lineEnding`, `subtitle`),
 *   view state (`wrap`, `toggleWrap`, `line`, `setLine`), find (`finding`, `toggleFind`, `query`,
 *   `setQuery`, `matches`, `matchIndex`, `nextMatch`, `prevMatch`, `focusLine`), editing (`editing`,
 *   `draft`, `setDraft`, `dirty`, `canEdit` (false when the file isn't valid UTF-8), `toggleEdit`,
 *   `saveError`) and `openWith()`.
 */
export function useTextViewer(path: string) {
  const name = basename(path);
  const language = languageOf(name);
  const markdown = isMarkdownFile(name);
  const [load, setLoad] = useState<TextLoad | null>(null);
  // Markdown opens as a formatted preview; everything else as source.
  const [preview, setPreview] = useState(markdown);

  useEffect(() => {
    let live = true;
    readTextFile(path).then((r) => live && setLoad(r));
    return () => {
      live = false;
    };
  }, [path]);

  const doc = useMemo(() => (load?.ok ? parseText(load.text) : null), [load]);
  const lines = useMemo(() => doc?.lines ?? [], [doc]);

  const [wrap, setWrap] = useState(true);
  const [line, setLine] = useState(0);

  // ---- Find ----
  const [finding, setFinding] = useState(false);
  const [query, setQuery] = useState('');
  const [matchIndex, setMatchIndex] = useState(0);
  const matches = useMemo(() => findInLines(lines, finding ? query : ''), [lines, finding, query]);
  const focusLine = matches.order.length > 0 ? matches.order[Math.min(matchIndex, matches.order.length - 1)]! : line;
  const step = (by: number) => {
    const n = matches.order.length;
    if (n === 0) return;
    const next = (matchIndex + by + n) % n;
    setMatchIndex(next);
    setLine(matches.order[next]!);
  };

  // ---- Edit ----
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [saveError, setSaveError] = useState(false);
  const dirty = editing && !!load?.ok && draft !== load.text;
  // Bytes that aren't UTF-8 (Latin-1 / UTF-16 text, binary files) decode to U+FFFD; saving would
  // write those replacement characters back and destroy the originals, so such files stay read-only.
  const canEdit = useMemo(() => !!load?.ok && !load.text.includes('\uFFFD'), [load]);
  const toggleEdit = () => {
    if (!load?.ok || !doc || !canEdit) return;
    if (!editing) {
      setDraft(load.text);
      setFinding(false);
      setEditing(true);
      return;
    }
    if (draft !== load.text) {
      const text = withLineEnding(draft, doc.lineEnding);
      const size = saveTextFile(path, text);
      if (size === null) {
        setSaveError(true);
        return;
      }
      setLoad({ ok: true, text, size });
    }
    setSaveError(false);
    setEditing(false);
  };

  const subtitle = editing
    ? dirty
      ? 'Editing · unsaved'
      : 'Editing'
    : finding && query
      ? `Find: ${query} · ${matches.total} ${matches.total === 1 ? 'match' : 'matches'}`
      : load?.ok
        ? textSummary(lines.length, load.size)
        : '';

  return {
    name,
    load,
    lines,
    language,
    markdown,
    preview: markdown && preview,
    togglePreview: () => {
      setPreview((p) => !p);
      setFinding(false);
    },
    code: isCode(language),
    lineEnding: doc?.lineEnding ?? 'LF',
    subtitle,
    wrap,
    toggleWrap: () => setWrap((w) => !w),
    line,
    setLine,
    finding,
    toggleFind: () => {
      setFinding((f) => !f);
      setMatchIndex(0);
    },
    query,
    setQuery: (q: string) => {
      setQuery(q);
      setMatchIndex(0);
    },
    matches,
    matchIndex,
    nextMatch: () => step(1),
    prevMatch: () => step(-1),
    focusLine,
    editing,
    draft,
    setDraft,
    dirty,
    canEdit,
    toggleEdit,
    saveError,
    openWith: () => openWithOtherApp(path),
  };
}
