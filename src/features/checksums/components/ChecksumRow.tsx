import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `ChecksumRow`. */
export interface ChecksumRowProps {
  label: string;
  /** Lowercase hex, or empty until computed. */
  digest: string;
  /** "Done", "Computing", "Matches clipboard"… */
  status: string;
  /** The digest matches the clipboard: drawn in the success colour. */
  matched: boolean;
  /** Just copied: the button shows a tick. */
  copied: boolean;
  onCopy: () => void;
  last: boolean;
}

/** One algorithm in the Checksums section: name and status, the digest, and a copy button. */
export function ChecksumRow({ label, digest, status, matched, copied, onCopy, last }: ChecksumRowProps) {
  const theme = useTheme();
  const tint = matched ? theme.colors.success : undefined;
  return (
    <View style={[styles.row, { borderBottomWidth: last ? 0 : 1, borderBottomColor: theme.colors.separator }]}>
      <View style={styles.text}>
        <View style={styles.head}>
          <Text variant="callout" style={{ fontFamily: theme.type.label.fontFamily }}>
            {label}
          </Text>
          <Text variant="caption" color={tint} tone={tint ? undefined : 'tertiary'}>
            {status}
          </Text>
        </View>
        <Text variant="mono" color={tint} tone={tint || digest ? undefined : 'tertiary'} selectable>
          {digest || '—'}
        </Text>
      </View>
      {!!digest && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={copied ? 'Copied' : `Copy ${label}`}
          onPress={onCopy}
          hitSlop={8}
          style={[styles.copy, { backgroundColor: copied ? theme.colors.success : theme.colors.control }]}
        >
          <Icon name={copied ? 'check' : 'copy'} size={16} color={copied ? theme.colors.ground : theme.colors.text} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14 },
  text: { flex: 1, minWidth: 0, gap: 4 },
  head: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  copy: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
});
