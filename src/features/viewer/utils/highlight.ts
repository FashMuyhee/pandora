/** A small, language-agnostic syntax highlighter for one line of code. Pure, no React. */

/** What a token is, which picks its colour. */
export type TokenKind = 'plain' | 'keyword' | 'string' | 'number' | 'comment' | 'type' | 'function' | 'punct';

/** A run of text with one colour. */
export interface Token {
  text: string;
  kind: TokenKind;
}

const KEYWORDS = new Set(
  (
    'abstract and as async await break case catch class const continue data def default defer del do elif else enum ' +
    'export extends false final finally fn for from fun func function get go if impl implements import in interface ' +
    'is lambda let match mod module mut namespace new nil none not null object of or override package pass private ' +
    'protected pub public raise return self set static struct super switch this throw throws trait true try type ' +
    'typeof undefined use val var void when where while with yield'
  ).split(' '),
);

// Comments, strings, numbers, words, whitespace, then any single character.
const TOKEN = /\/\/.*|#(?![\w{]).*|\/\*.*?(\*\/|$)|"(?:\\.|[^"\\])*"?|'(?:\\.|[^'\\])*'?|`[^`]*`?|\b\d[\w.]*|[A-Za-z_$][\w$]*|\s+|./g;

/**
 * Splits a line into coloured tokens.
 *
 * @param line - One line of source.
 * @returns Tokens covering the whole line, in order.
 */
export function highlightLine(line: string): Token[] {
  const tokens: Token[] = [];
  for (const m of line.matchAll(TOKEN)) {
    const s = m[0];
    const next = line[(m.index ?? 0) + s.length];
    let kind: TokenKind = 'plain';
    if (s.startsWith('//') || s.startsWith('/*') || (s.startsWith('#') && s.length > 1)) kind = 'comment';
    else if (s[0] === '"' || s[0] === "'" || s[0] === '`') kind = 'string';
    else if (/^\d/.test(s)) kind = 'number';
    else if (KEYWORDS.has(s)) kind = 'keyword';
    else if (/^[A-Z]/.test(s)) kind = /^[A-Z_\d]+$/.test(s) && s.length > 1 ? 'number' : 'type';
    else if (/^[A-Za-z_$]/.test(s) && next === '(') kind = 'function';
    else if (/^[^\w\s]$/.test(s)) kind = 'punct';
    // Merge plain runs so a line renders as few spans as possible.
    const last = tokens[tokens.length - 1];
    if (last && last.kind === kind && kind === 'plain') last.text += s;
    else tokens.push({ text: s, kind });
  }
  return tokens;
}
