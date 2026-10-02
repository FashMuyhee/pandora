import { FlashList, type FlashListRef } from '@shopify/flash-list';
import { useEffect, useMemo, useRef } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import type { LineMatches } from '../utils/textDocument';
import { CodeLine } from './CodeLine';

/** Width of one Geist Mono character at 11 px, for sizing the unwrapped canvas. */
const CHAR_WIDTH = 6.7;
/** Line-number gutter plus gaps, in px. */
const GUTTER = 52;

/** Props for `CodeView`. */
export interface CodeViewProps {
  lines: string[];
  code: boolean;
  wrap: boolean;
  /** Highlighted (current) line. */
  line: number;
  onSelectLine: (index: number) => void;
  matches: Map<number, LineMatches>;
  /** Line to bring into view (the current search hit); changes scroll the list. */
  focusLine: number;
  bottomInset: number;
}

/** Virtualised, numbered lines of a text file; scrolls sideways when wrapping is off. */
export function CodeView({ lines, code, wrap, line, onSelectLine, matches, focusLine, bottomInset }: CodeViewProps) {
  const { width } = useWindowDimensions();
  const list = useRef<FlashListRef<string>>(null);
  const longest = useMemo(() => lines.reduce((m, l) => Math.max(m, l.length), 0), [lines]);

  useEffect(() => {
    if (matches.size > 0) list.current?.scrollToIndex({ index: focusLine, viewPosition: 0.3, animated: true });
  }, [focusLine, matches]);

  const content = (
    <FlashList
      ref={list}
      data={lines}
      extraData={{ line, matches, wrap }}
      keyExtractor={(_, i) => String(i)}
      renderItem={({ item, index }) => (
        <CodeLine index={index} text={item} code={code} wrap={wrap} current={index === line} matches={matches.get(index)} onSelect={onSelectLine} />
      )}
      contentContainerStyle={{ paddingBottom: bottomInset, paddingHorizontal: 12, paddingTop: 10 }}
    />
  );

  if (wrap) return <View style={styles.fill}>{content}</View>;
  return (
    <ScrollView horizontal style={styles.fill} contentContainerStyle={{ width: Math.max(width, longest * CHAR_WIDTH + GUTTER) }}>
      <View style={styles.fill}>{content}</View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
