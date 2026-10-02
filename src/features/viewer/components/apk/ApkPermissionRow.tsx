import type { ApkPermission } from 'pandora-core';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { permissionConstant, permissionTitle } from '../../utils/apkLabels';

/** Props for `ApkPermissionRow`. */
export interface ApkPermissionRowProps {
  permission: ApkPermission;
  index: number;
  expanded: boolean;
  onToggle: (index: number) => void;
}

/** A requested permission: shield (amber when sensitive), name, badge; expands to the constant. */
export const ApkPermissionRow = memo(function ApkPermissionRow({ permission, index, expanded, onToggle }: ApkPermissionRowProps) {
  const theme = useTheme();
  const c = theme.colors;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded }}
      accessibilityLabel={`${permissionTitle(permission)}${permission.sensitive ? ', sensitive' : ''}`}
      onPress={() => onToggle(index)}
      style={[styles.row, { backgroundColor: expanded ? c.control : 'transparent' }]}
    >
      <View style={styles.line}>
        <Icon name="shield" size={18} color={permission.sensitive ? c.warning : c.textSecondary} />
        <Text variant="body" numberOfLines={expanded ? undefined : 1} style={styles.name}>
          {permissionTitle(permission)}
        </Text>
        {permission.sensitive && (
          <View style={[styles.badge, { backgroundColor: c.surfaceRaised }]}>
            <Text variant="micro" color={c.warning}>
              Sensitive
            </Text>
          </View>
        )}
        <View style={{ transform: [{ rotate: expanded ? '180deg' : '0deg' }] }}>
          <Icon name="chevronDown" size={16} color={c.textTertiary} />
        </View>
      </View>
      {expanded && (
        <Text variant="mono" tone="tertiary" style={styles.constant}>
          {permissionConstant(permission.name)}
        </Text>
      )}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: { borderRadius: 14, paddingHorizontal: 12, paddingVertical: 12, gap: 6 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  name: { flex: 1 },
  badge: { paddingHorizontal: 8, height: 22, borderRadius: 11, justifyContent: 'center' },
  constant: { marginLeft: 30, fontSize: 11 },
});
