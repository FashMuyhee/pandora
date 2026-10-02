import { Image } from 'expo-image';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { usePdfPage } from '../../hooks/usePdfPage';

/** Props for `PdfPage`. */
export interface PdfPageProps {
  path: string;
  /** 0-based page index. */
  page: number;
  count: number;
  /** Drawn size in px; the page renders at device resolution. */
  width: number;
  height: number;
  pixelRatio: number;
}

/** One white PDF page with a soft shadow, rendered natively when it scrolls into view. */
export const PdfPage = memo(function PdfPage({ path, page, count, width, height, pixelRatio }: PdfPageProps) {
  const theme = useTheme();
  const uri = usePdfPage(path, page, width * Math.min(pixelRatio, 2.5));
  return (
    <View accessibilityLabel={`Page ${page + 1} of ${count}`} style={[styles.page, { width, height, backgroundColor: theme.colors.paper }]}>
      {uri ? (
        <Image source={{ uri }} recyclingKey={uri} contentFit="fill" transition={80} style={StyleSheet.absoluteFill} />
      ) : (
        <Text variant="mono" color={theme.colors.textTertiary} style={styles.number}>
          {page + 1}
        </Text>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  page: { borderRadius: 4, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', boxShadow: '0 12px 32px rgba(0,0,0,0.5)' },
  number: { fontSize: 12 },
});
