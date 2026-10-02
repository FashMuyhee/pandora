import { Image } from 'expo-image';
import { memo, useEffect, useRef } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { usePdfPage } from '../../hooks/usePdfPage';

/** Props for `PdfThumbStrip`. */
export interface PdfThumbStripProps {
  path: string;
  count: number;
  page: number;
  /** Pages with search hits get a dot. */
  hitPages: ReadonlySet<number>;
  onPick: (page: number) => void;
  /** False while the pages are being scrolled: the strip slides down out of the way. */
  visible: boolean;
}

const THUMB_W = 36;
const THUMB_H = 50;
const ITEM = THUMB_W + 8;
const BAR_H = 96;

/** One page thumbnail with its number. */
const Thumb = memo(function Thumb({ path, page, current, hit, onPick }: { path: string; page: number; current: boolean; hit: boolean; onPick: (p: number) => void }) {
  const theme = useTheme();
  const uri = usePdfPage(path, page, THUMB_W * 2);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Page ${page + 1}${hit ? ', has matches' : ''}`}
      accessibilityState={{ selected: current }}
      onPress={() => onPick(page)}
      style={[styles.item, { opacity: current ? 1 : 0.6 }]}
    >
      <View style={[styles.thumb, { backgroundColor: theme.colors.paper, borderColor: current ? theme.colors.text : 'transparent' }]}>
        {uri && <Image source={{ uri }} recyclingKey={uri} contentFit="cover" style={StyleSheet.absoluteFill} />}
      </View>
      {hit && <View style={[styles.dot, { backgroundColor: theme.colors.accent }]} />}
      <Text variant="mono" color={current ? theme.colors.text : theme.colors.textTertiary} style={styles.number}>
        {page + 1}
      </Text>
    </Pressable>
  );
});

/** Floating strip of page thumbnails at the bottom of the PDF viewer; follows the current page and slides away while scrolling. */
export function PdfThumbStrip({ path, count, page, hitPages, onPick, visible }: PdfThumbStripProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const list = useRef<FlatList<number>>(null);
  const pages = Array.from({ length: count }, (_, i) => i);
  const hideBy = BAR_H + insets.bottom + 24;
  const slide = useAnimatedStyle(() => {
    const duration = theme.reduceMotion ? 0 : 220;
    return {
      opacity: withTiming(visible ? 1 : 0, { duration }),
      transform: [{ translateY: withTiming(visible ? 0 : hideBy, { duration }) }],
    };
  });

  useEffect(() => {
    if (count > 0) list.current?.scrollToIndex({ index: page, viewPosition: 0.5, animated: true });
  }, [page, count]);

  return (
    <Animated.View
      accessibilityLabel="Pages"
      pointerEvents={visible ? 'auto' : 'none'}
      style={[styles.bar, { bottom: insets.bottom + 24, backgroundColor: theme.colors.sheet, borderColor: theme.colors.dock.border }, slide]}
    >
      <FlatList
        ref={list}
        horizontal
        data={pages}
        keyExtractor={String}
        extraData={{ page, hitPages }}
        showsHorizontalScrollIndicator={false}
        getItemLayout={(_, i) => ({ length: ITEM, offset: 16 + ITEM * i, index: i })}
        contentContainerStyle={styles.content}
        renderItem={({ item }) => <Thumb path={path} page={item} current={item === page} hit={hitPages.has(item)} onPick={onPick} />}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', left: 16, right: 16, height: BAR_H, borderRadius: 32, borderWidth: 1, overflow: 'hidden' },
  content: { paddingHorizontal: 16, alignItems: 'center' },
  item: { width: ITEM, alignItems: 'center', gap: 5 },
  thumb: { width: THUMB_W, height: THUMB_H, borderRadius: 4, borderWidth: 2, overflow: 'hidden' },
  dot: { position: 'absolute', right: 1, top: -3, width: 8, height: 8, borderRadius: 4 },
  number: { fontSize: 10 },
});
