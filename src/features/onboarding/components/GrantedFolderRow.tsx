import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { IconWell } from '@/components/ui/IconWell';
import { StatusDot } from '@/components/ui/StatusDot';
import { Text } from '@/components/ui/Text';
import type { GrantedFolder } from '@/features/access/types';
import { plural } from '@/lib/format';
import { useTheme } from '@/theme';

/** Props for `GrantedFolderRow`. */
export interface GrantedFolderRowProps {
  folder: GrantedFolder;
  /** Item count, or -1 when access was lost. */
  count: number;
  onRemove: () => void;
}

/** A granted folder on the Choose folders step: status dot, item count and a remove button. */
export function GrantedFolderRow({ folder, count, onRemove }: GrantedFolderRowProps) {
  const theme = useTheme();
  const ok = count >= 0;
  return (
    <View style={[styles.row, { borderBottomColor: theme.colors.separator }]}>
      <IconWell icon="folder" size={40} radius={12} iconSize={20} background={theme.colors.kinds.folder.bg} color={theme.colors.kinds.folder.fg} />
      <View style={styles.text}>
        <Text variant="body" style={{ fontFamily: theme.type.label.fontFamily }} numberOfLines={1}>
          {folder.name}
        </Text>
        <View style={styles.status}>
          <StatusDot size={6} color={ok ? theme.colors.success : theme.colors.danger} />
          <Text variant="caption" tone="tertiary">
            {ok ? 'Internal · ' : 'Access lost'}
          </Text>
          {ok && (
            <Text variant="mono" tone="tertiary">
              {plural(count, 'item')}
            </Text>
          )}
        </View>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${folder.name}`} onPress={onRemove} style={styles.remove}>
        <Icon name="close" size={18} color={theme.colors.textTertiary} strokeWidth={1.9} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { height: 68, flexDirection: 'row', alignItems: 'center', gap: 14, paddingLeft: 16, paddingRight: 8, borderBottomWidth: 1 },
  text: { flex: 1, gap: 3 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  remove: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
