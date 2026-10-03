/** Recovery phrase parsing. Pure functions. */

/**
 * Splits typed or pasted text into lower-case words (numbers like "1." from a written list are dropped).
 *
 * @param text - What the user typed.
 * @returns The words in order.
 */
export function parsePhrase(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter(Boolean);
}
