import { useMemo } from 'react';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { fontFamily, useTheme } from '@/theme';

import { parseMarkdown, type MdBlock, type MdSpan } from '../utils/markdown';

/** Props for `MarkdownView`. */
export interface MarkdownViewProps {
  /** Raw Markdown source. */
  text: string;
  /** Space to leave under the content for the status bar / safe area. */
  bottomInset: number;
}

/** Heading font size and line height per level (h1…h6). */
const HEADING_SIZE = [
  { fontSize: 26, lineHeight: 32 },
  { fontSize: 21, lineHeight: 28 },
  { fontSize: 18, lineHeight: 24 },
  { fontSize: 16, lineHeight: 22 },
  { fontSize: 14, lineHeight: 20 },
  { fontSize: 13, lineHeight: 18 },
];

/** Opens a link run's destination; only web and mail URLs are followed. */
function openLink(href?: string) {
  if (href && /^(https?|mailto):/i.test(href)) Linking.openURL(href).catch(() => undefined);
}

/** Renders one block's inline runs as nested, styled text. */
function Spans({ spans }: { spans: MdSpan[] }) {
  const theme = useTheme();
  const codeBg = { backgroundColor: theme.colors.surfaceRaised, color: theme.colors.accentInk };
  return (
    <>
      {spans.map((s, i) => {
        if (s.kind === 'link') {
          return (
            <Text key={i} color={theme.colors.accent} style={styles.link} onPress={() => openLink(s.href)}>
              {s.text}
            </Text>
          );
        }
        const style = [
          s.kind === 'bold' && styles.bold,
          s.kind === 'italic' && styles.italic,
          s.kind === 'boldItalic' && styles.boldItalic,
          s.kind === 'strike' && styles.strike,
          s.kind === 'code' && [styles.codeInline, codeBg],
        ];
        return (
          <Text key={i} variant={s.kind === 'code' ? 'mono' : 'bodyRegular'} style={style}>
            {s.text}
          </Text>
        );
      })}
    </>
  );
}

/** Draws a single parsed Markdown block. */
function Block({ block }: { block: MdBlock }) {
  const theme = useTheme();
  switch (block.type) {
    case 'heading': {
      const size = HEADING_SIZE[Math.min(block.level, 6) - 1]!;
      return (
        <Text style={[styles.heading, size, block.level === 1 && styles.h1, { borderBottomColor: theme.colors.separator }]}>
          <Spans spans={block.spans} />
        </Text>
      );
    }
    case 'paragraph':
      return (
        <Text variant="bodyRegular" style={styles.paragraph}>
          <Spans spans={block.spans} />
        </Text>
      );
    case 'code':
      return (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.codeBlock, { backgroundColor: theme.colors.surfaceRaised }]}>
          <Text variant="mono" style={styles.codeText}>
            {block.text}
          </Text>
        </ScrollView>
      );
    case 'quote':
      return (
        <View style={[styles.quote, { borderLeftColor: theme.colors.accent }]}>
          <Text variant="bodyRegular" tone="secondary">
            <Spans spans={block.spans} />
          </Text>
        </View>
      );
    case 'listItem':
      return (
        <View style={[styles.listItem, { marginLeft: block.indent * 18 }]}>
          <Text variant="bodyRegular" tone="secondary" style={styles.marker}>
            {block.ordered ? block.marker.replace(/[.)]$/, '.') : '•'}
          </Text>
          <Text variant="bodyRegular" style={styles.listText}>
            <Spans spans={block.spans} />
          </Text>
        </View>
      );
    case 'rule':
      return <View style={[styles.rule, { backgroundColor: theme.colors.separator }]} />;
  }
}

/** Markdown preview: renders parsed blocks as styled, scrollable prose. */
export function MarkdownView({ text, bottomInset }: MarkdownViewProps) {
  const blocks = useMemo(() => parseMarkdown(text), [text]);
  return (
    <ScrollView style={styles.fill} contentContainerStyle={[styles.content, { paddingBottom: bottomInset }]}>
      {blocks.map((block, i) => (
        <Block key={i} block={block} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 12, gap: 10 },
  heading: { fontFamily: fontFamily.semibold, marginTop: 8, letterSpacing: -0.4 },
  h1: { borderBottomWidth: 1, paddingBottom: 8 },
  paragraph: { lineHeight: 23 },
  bold: { fontFamily: fontFamily.semibold },
  italic: { fontStyle: 'italic' },
  boldItalic: { fontFamily: fontFamily.semibold, fontStyle: 'italic' },
  strike: { textDecorationLine: 'line-through' },
  link: { textDecorationLine: 'underline' },
  codeInline: { fontSize: 13, borderRadius: 4, paddingHorizontal: 3 },
  codeBlock: { borderRadius: 12, paddingVertical: 12, paddingHorizontal: 14, marginVertical: 2 },
  codeText: { fontSize: 12.5, lineHeight: 19 },
  quote: { borderLeftWidth: 3, paddingLeft: 12, paddingVertical: 2 },
  listItem: { flexDirection: 'row', gap: 8, paddingRight: 8 },
  marker: { minWidth: 16, textAlign: 'right', lineHeight: 23 },
  listText: { flex: 1, lineHeight: 23 },
  rule: { height: 1, marginVertical: 8 },
});
