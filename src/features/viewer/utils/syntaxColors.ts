/** Token colours for the code viewer, from the theme. Pure, no React. */

import type { Theme } from '@/theme';

import type { TokenKind } from './highlight';

/**
 * Colour per token kind (TextViewer artboard: iris keywords, green strings, amber numbers,
 * violet types, blue calls, dim comments).
 *
 * @param theme - Current theme.
 * @returns A colour for every `TokenKind`.
 */
export function syntaxColors(theme: Theme): Record<TokenKind, string> {
  const c = theme.colors;
  return {
    plain: c.text,
    keyword: c.accent,
    string: c.category.photos,
    number: c.category.archives,
    comment: c.textTertiary,
    type: c.category.audio,
    function: c.category.documents,
    punct: c.textSecondary,
  };
}
