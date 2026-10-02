import { FlatList, StyleSheet, View } from 'react-native';

import { Toast } from '@/components/feedback/Toast';
import { OverlaySlot } from '@/components/layout/OverlaySlot';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { useAppList } from '../hooks/useAppList';
import { AppRow } from './AppRow';
import { AppsHeader } from './AppsHeader';
import { AppsTopBar } from './AppsTopBar';

/** App manager (AppManager artboard): installed apps by size, expandable rows, backup and uninstall. */
export function AppList() {
  const theme = useTheme();
  const l = useAppList();
  return (
    <View style={[styles.root, { backgroundColor: theme.colors.ground }]}>
      <AppsTopBar onSearch={l.toggleSearch} sort={l.sort} onSort={l.nextSort} />
      <FlatList
        data={l.apps ?? []}
        keyExtractor={(a) => a.packageName}
        renderItem={({ item }) => (
          <AppRow
            app={item}
            expanded={l.expanded === item.packageName}
            busy={l.busy === item.packageName}
            onToggle={l.toggleExpanded}
            onBackup={l.backup}
            onUninstall={l.uninstall}
          />
        )}
        ListHeaderComponent={
          <AppsHeader
            summary={l.summary}
            tab={l.tab}
            counts={l.counts}
            onTab={l.setTab}
            searching={l.searching}
            query={l.query}
            onQuery={l.setQuery}
            usageAccess={l.usageAccess}
          />
        }
        ListEmptyComponent={
          <Text variant="callout" tone="tertiary" style={styles.empty}>
            {l.apps ? (l.query ? 'No apps match.' : 'No apps here.') : 'Reading installed apps…'}
          </Text>
        }
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
      />
      <OverlaySlot>
        <Toast message={l.toast} />
      </OverlaySlot>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  list: { paddingHorizontal: 12, paddingBottom: 40 },
  empty: { paddingHorizontal: 8, paddingTop: 16 },
});
