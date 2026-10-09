import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { SearchBar } from '@/features/search/components/SearchBar';
import { SearchFilterBar } from '@/features/search/components/SearchFilterBar';
import { SearchFooter } from '@/features/search/components/SearchFooter';
import { SearchResultList } from '@/features/search/components/SearchResultList';
import { SearchSummary } from '@/features/search/components/SearchSummary';
import { useSearchScreen } from '@/features/search/hooks/useSearchScreen';
import { useTheme } from '@/theme';

/** Name search across storage (SearchResults.dc.html), run by the native core off the JS thread. */
export default function SearchScreen() {
  const theme = useTheme();
  const { root, q } = useLocalSearchParams<{ root?: string; q?: string }>();
  const search = useSearchScreen({ folderRoot: root, initialQuery: q });

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.ground }}>
      <SearchBar value={search.input.text} onChange={search.input.setText} />
      <SearchFilterBar filters={search.filters.state} onToggle={search.filters.toggle} canScopeToFolder={search.filters.canScopeToFolder} />
      <SearchResultList
        rows={search.rows}
        highlight={search.highlight}
        onToggleGroup={search.toggleGroup}
        header={<SearchSummary summary={search.summary} elapsedMs={search.elapsedMs} />}
        footer={<SearchFooter query={search.query} noMatches={search.noMatches} filtered={search.filtered} />}
      />
    </View>
  );
}
