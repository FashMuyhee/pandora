import { StyleSheet, View } from 'react-native';

import { Chip } from '@/components/ui/Chip';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `TextToolbar`. */
export interface TextToolbarProps {
  wrap: boolean;
  onToggleWrap: () => void;
  language: string;
  lineEnding: string;
}

/** Chips under the text viewer's top bar: Wrap toggle, language, encoding and line ending. */
export function TextToolbar({ wrap, onToggleWrap, language, lineEnding }: TextToolbarProps) {
  const theme = useTheme();
  return (
    <View style={[styles.row, { borderBottomColor: theme.colors.separator }]}>
      <Chip label="Wrap" leadingIcon="listBullets" selected={wrap} onPress={onToggleWrap} accessibilityLabel={wrap ? 'Wrap lines, on' : 'Wrap lines, off'} />
      <Chip label={language} />
      <Chip label="UTF-8" />
      <Text variant="mono" tone="tertiary" style={styles.eol}>
        {lineEnding}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, paddingTop: 14, paddingBottom: 12, borderBottomWidth: 1 },
  eol: { marginLeft: 'auto', fontSize: 11 },
});
