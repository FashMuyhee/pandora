import type { ApkInfo } from 'pandora-core';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { groupHex } from '../../utils/apkLabels';

/** Props for `ApkSignature`. */
export interface ApkSignatureProps {
  info: ApkInfo;
  copied: boolean;
  onCopy: () => void;
}

/** Signing certificate: whether it matches the installed app, the subject and a copyable SHA-256. */
export function ApkSignature({ info, copied, onCopy }: ApkSignatureProps) {
  const theme = useTheme();
  const c = theme.colors;
  const installed = !!info.installedVersion;
  if (!info.certSha256) {
    return (
      <Text variant="subhead" tone="secondary">
        This APK isn&apos;t signed, so Android won&apos;t install it.
      </Text>
    );
  }
  return (
    <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }]}>
      {installed && (
        <View style={[styles.badge, { backgroundColor: info.sameSigner ? c.successSoft : c.dangerSoft }]}>
          <Icon name={info.sameSigner ? 'check' : 'warn'} size={14} color={info.sameSigner ? c.success : c.danger} />
          <Text variant="micro" color={info.sameSigner ? c.success : c.danger}>
            {info.sameSigner ? `Matches installed ${info.installedVersion}` : `Different signer from installed ${info.installedVersion}`}
          </Text>
        </View>
      )}
      <Text variant="caption" tone="tertiary" numberOfLines={2}>
        {`SHA-256${info.certSubject ? ` · ${info.certSubject}` : ''}`}
      </Text>
      <View style={styles.hashRow}>
        <Text variant="mono" selectable style={styles.hash}>
          {groupHex(info.certSha256)}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={copied ? 'Copied' : 'Copy SHA-256 fingerprint'}
          onPress={onCopy}
          style={[styles.copy, { backgroundColor: copied ? c.success : c.control }]}
        >
          <Icon name={copied ? 'check' : 'copy'} size={16} color={copied ? c.onPrimary : c.text} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 20, borderWidth: 1, padding: 16, gap: 8 },
  badge: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, height: 26, paddingHorizontal: 10, borderRadius: 13 },
  hashRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  hash: { flex: 1, fontSize: 11, lineHeight: 17 },
  copy: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
