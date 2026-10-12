/** A small, dependency-free Markdown parser for the viewer's preview. Pure, no React. */

/** Inline run styles. A run carries exactly one style; nesting is flattened to the outer style. */
export type InlineKind = 'text' | 'bold' | 'italic' | 'boldItalic' | 'code' | 'strike' | 'link';

/** One styled run of inline text. */
export interface MdSpan {
  kind: InlineKind;
  text: string;
  /** Destination for `link` runs (also used for image alt → link). */
  href?: string;
}

/** A top-level block. Lists are flattened to one `listItem` block per line. */
export type MdBlock =
  | { type: 'heading'; level: number; spans: MdSpan[] }
  | { type: 'paragraph'; spans: MdSpan[] }
  | { type: 'code'; lang: string; text: string }
  | { type: 'quote'; spans: MdSpan[] }
  | { type: 'listItem'; ordered: boolean; marker: string; indent: number; spans: MdSpan[] }
  | { type: 'rule' };

const HEADING = /^(#{1,6})\s+(.*)$/;
const RULE = /^\s*([-*_])\s*(\1\s*){2,}$/;
const FENCE = /^(\s*)(```+|~~~+)(.*)$/;
const LIST = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
const QUOTE = /^\s*>\s?/;

/**
 * Parses Markdown source into a flat list of blocks for the preview renderer.
 *
 * Supports ATX headings, fenced code, block quotes, ordered/unordered (nested) lists, thematic
 * breaks and paragraphs; setext headings and tables fall back to plain paragraphs.
 *
 * @param source - The whole file's text.
 * @returns The blocks, in document order.
 */
export function parseMarkdown(source: string): MdBlock[] {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const blocks: MdBlock[] = [];
  let paragraph: string[] = [];

  const flush = () => {
    if (paragraph.length === 0) return;
    blocks.push({ type: 'paragraph', spans: parseInline(paragraph.join(' ').trim()) });
    paragraph = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;

    const fence = FENCE.exec(line);
    if (fence) {
      flush();
      const close = fence[2]![0]!; // ` or ~
      const body: string[] = [];
      for (i++; i < lines.length && !lines[i]!.trimStart().startsWith(close.repeat(3)); i++) body.push(lines[i]!);
      blocks.push({ type: 'code', lang: fence[3]!.trim(), text: body.join('\n') });
      continue;
    }

    if (line.trim() === '') {
      flush();
      continue;
    }

    if (RULE.test(line)) {
      flush();
      blocks.push({ type: 'rule' });
      continue;
    }

    const heading = HEADING.exec(line);
    if (heading) {
      flush();
      blocks.push({ type: 'heading', level: heading[1]!.length, spans: parseInline(heading[2]!.replace(/\s+#+\s*$/, '').trim()) });
      continue;
    }

    if (QUOTE.test(line)) {
      flush();
      const quoted: string[] = [];
      for (; i < lines.length && QUOTE.test(lines[i]!); i++) quoted.push(lines[i]!.replace(QUOTE, ''));
      i--;
      blocks.push({ type: 'quote', spans: parseInline(quoted.join(' ').trim()) });
      continue;
    }

    const list = LIST.exec(line);
    if (list) {
      flush();
      const indent = Math.min(Math.floor(list[1]!.replace(/\t/g, '  ').length / 2), 4);
      blocks.push({ type: 'listItem', ordered: /\d/.test(list[2]!), marker: list[2]!, indent, spans: parseInline(list[3]!.trim()) });
      continue;
    }

    paragraph.push(line.trim());
  }
  flush();
  return blocks;
}

/** Emphasis delimiters, longest first so `***` wins over `**` and `*`. */
const DELIMS: [string, InlineKind][] = [
  ['***', 'boldItalic'], ['___', 'boldItalic'], ['**', 'bold'], ['__', 'bold'], ['~~', 'strike'], ['*', 'italic'], ['_', 'italic'],
];

/** True when the char at `at` is a word character, so intra-word `_` isn't treated as emphasis. */
const isWord = (src: string, at: number) => at >= 0 && at < src.length && /\w/.test(src[at]!);

/**
 * Splits inline Markdown into styled runs: code spans, links/images, emphasis and strikethrough.
 *
 * @param src - A single logical line of text (paragraphs are pre-joined).
 * @returns The runs in order; plain text between markup becomes `text` runs.
 */
export function parseInline(src: string): MdSpan[] {
  const out: MdSpan[] = [];
  let plain = '';
  const pushPlain = () => {
    if (plain) out.push({ kind: 'text', text: plain });
    plain = '';
  };

  let i = 0;
  while (i < src.length) {
    const c = src[i]!;

    // Inline code: the span between single backticks, left verbatim.
    if (c === '`') {
      const end = src.indexOf('`', i + 1);
      if (end > i + 1) {
        pushPlain();
        out.push({ kind: 'code', text: src.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }

    // Link [text](url) or image ![alt](url); both render as a tappable link.
    if (c === '[' || (c === '!' && src[i + 1] === '[')) {
      const open = c === '!' ? i + 1 : i;
      const close = src.indexOf(']', open + 1);
      if (close > open && src[close + 1] === '(') {
        const paren = src.indexOf(')', close + 2);
        if (paren > close) {
          pushPlain();
          const label = src.slice(open + 1, close);
          const url = src.slice(close + 2, paren).split(/\s+/)[0] ?? '';
          out.push({ kind: 'link', text: label || url, href: url });
          i = paren + 1;
          continue;
        }
      }
    }

    // Emphasis / strong / strikethrough.
    const delim = matchDelim(src, i);
    if (delim) {
      pushPlain();
      out.push({ kind: delim.kind, text: delim.text });
      i = delim.end;
      continue;
    }

    plain += c;
    i++;
  }
  pushPlain();
  return out;
}

/** Matches an emphasis run starting at `i`, or null. Underscore runs must sit on a word boundary. */
function matchDelim(src: string, i: number): { kind: InlineKind; text: string; end: number } | null {
  for (const [delim, kind] of DELIMS) {
    if (!src.startsWith(delim, i)) continue;
    if (delim[0] === '_' && isWord(src, i - 1)) continue; // snake_case is not emphasis
    const end = src.indexOf(delim, i + delim.length);
    if (end < 0) continue;
    const inner = src.slice(i + delim.length, end);
    // A marker touching whitespace on the inside (" *" / "* ") isn't emphasis in Markdown.
    if (inner.length === 0 || /^\s|\s$/.test(inner)) continue;
    return { kind, text: inner, end: end + delim.length };
  }
  return null;
}
