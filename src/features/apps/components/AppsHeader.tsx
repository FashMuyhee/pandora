import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Chip } from '@/components/ui/Chip';
import { FieldBox } from '@/components/ui/FieldBox';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { formatCount } from '@/lib/format';
import { useTheme } from '@/theme';

import type { AppTab } from '../constants';
import { UsageAccessBanner } from './UsageAccessBanner';

/** Props for `AppsHeader`. */
export interface AppsHeaderProps {
  summary: string;
  tab: AppTab;
  counts: Record<AppTab, number>;
  onTab: (tab: AppTab) => void;
  searching: boolean;
  query: string;
  onQuery: (q: string) => void;
  usageAccess: boolean;
}

/** Title, summary, optional search field, Usage access prompt and the User / System chips. */
export function AppsHeader({ summary, tab, counts, onTab, searching, query, onQuery, usageAccess }: AppsHeaderProps) {
  const theme = useTheme();
  return (
    <View style={styles.root}>
      <View style={styles.title}>
        <Text variant="subhead" tone="tertiary">
          Tools / Apps
        </Text>
        <Text variant="largeTitle" accessibilityRole="header">
          Apps
        </Text>
        <Text variant="subhead" tone="secondary" tabular>
          {summary}
        </Text>
      </View>
      {searching && (
        <FieldBox>
          <Icon name="search" size={18} color={theme.colors.textTertiary} />
          <TextInput
            autoFocus
            accessibilityLabel="Search apps"
            value={query}
            onChangeText={onQuery}
            placeholder="Search apps"
            placeholderTextColor={theme.colors.textTertiary}
            autoCorrect={false}
            autoCapitalize="none"
            cursorColor={theme.colors.accent}
            style={[theme.type.body, styles.input, { color: theme.colors.text }]}
          />
          {query ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => onQuery('')} hitSlop={8}>
              <Icon name="close" size={18} color={theme.colors.textTertiary} />
            </Pressable>
          ) : null}
        </FieldBox>
      )}
      {!usageAccess && <UsageAccessBanner />}
      <View style={styles.chips}>
        <Chip label={`User  ${formatCount(counts.user)}`} selected={tab === 'user'} onPress={() => onTab('user')} />
        <Chip label={`System  ${formatCount(counts.system)}`} selected={tab === 'system'} onPress={() => onTab('system')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { paddingHorizontal: 8, gap: 14, paddingBottom: 8 },
  title: { paddingTop: 10, gap: 2 },
  input: { flex: 1, minWidth: 0, fontSize: 16, padding: 0 },
  chips: { flexDirection: 'row', gap: 8 },
});
