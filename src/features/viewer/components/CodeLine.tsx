import { memo } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { highlightLine, type Token } from '../utils/highlight';
import type { LineMatches } from '../utils/textDocument';
import { syntaxColors } from '../utils/syntaxColors';

/** Props for `CodeLine`. */
export interface CodeLineProps {
  index: number;
  text: string;
  /** Colour tokens (code) or draw plain (prose). */
  code: boolean;
  wrap: boolean;
  current: boolean;
  /** Search hits on this line. */
  matches?: LineMatches;
  onSelect: (index: number) => void;
}

/** Splits tokens at search-hit boundaries so hits can get a background. */
function withMatches(tokens: Token[], matches: LineMatches | undefined): (Token & { hit: boolean })[] {
  if (!matches) return tokens.map((t) => ({ ...t, hit: false }));
  const out: (Token & { hit: boolean })[] = [];
  let pos = 0;
  for (const t of tokens) {
    let start = 0;
    while (start < t.text.length) {
      const at = pos + start;
      const range = matches.ranges.find(([s, e]) => at >= s && at < e);
      const edge = range ? range[1] : (matches.ranges.find(([s]) => s > at)?.[0] ?? Infinity);
      const len = Math.min(t.text.length - start, edge - at);
      out.push({ text: t.text.slice(start, start + len), kind: t.kind, hit: !!range });
      start += len;
    }
    pos += t.text.length;
  }
  return out;
}

/** One numbered line of the text viewer, syntax-coloured, with search hits and the current-line band. */
export const CodeLine = memo(function CodeLine({ index, text, code, wrap, current, matches, onSelect }: CodeLineProps) {
  const theme = useTheme();
  const colors = syntaxColors(theme);
  const tokens = withMatches(code ? highlightLine(text) : [{ text, kind: 'plain' }], matches);
  return (
    <Pressable
      accessibilityLabel={`Line ${index + 1}`}
      onPress={() => onSelect(index)}
      style={[styles.row, { backgroundColor: current ? theme.colors.accentSoft : 'transparent' }]}
    >
      <Text variant="mono" color={current ? theme.colors.text : theme.colors.textTertiary} style={styles.number}>
        {index + 1}
      </Text>
      <Text variant="mono" numberOfLines={wrap ? undefined : 1} style={[styles.code, !wrap && styles.noWrap]}>
        {tokens.length === 0 || text.length === 0
          ? ' '
          : tokens.map((t, i) => (
              <Text
                key={i}
                variant="mono"
                color={colors[t.kind]}
                style={[styles.code, t.kind === 'comment' && styles.italic, t.hit && { backgroundColor: theme.colors.accentSoft, color: theme.colors.accentInk }]}
              >
                {t.text}
              </Text>
            ))}
      </Text>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10, borderRadius: 6, paddingRight: 8 },
  number: { width: 32, textAlign: 'right', fontSize: 11, lineHeight: 17 },
  code: { flexShrink: 1, fontSize: 11, lineHeight: 17 },
  noWrap: { flexShrink: 0 },
  italic: { fontStyle: 'italic' },
});
