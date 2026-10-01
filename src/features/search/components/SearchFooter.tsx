import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';

/** Props for `SearchFooter`. */
export interface SearchFooterProps {
  query: string;
  /** The current query finished with zero (filtered) results. */
  noMatches: boolean;
}

/** Centred message under the results: a hint before typing, or "No matches". */
export function SearchFooter({ query, noMatches }: SearchFooterProps) {
  if (!query) return <Message title="Search your phone" body="Names, extensions and folders all work. Try a name or “.pdf”." />;
  if (noMatches) return <Message title="No matches" body={`Nothing named “${query}” with these filters. Try removing a filter.`} />;
  return null;
}

function Message({ title, body }: { title: string; body: string }) {
  return (
    <View style={styles.root}>
      <Text variant="title">{title}</Text>
      <Text variant="subhead" tone="secondary" style={styles.body}>
        {body}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', paddingTop: 64, gap: 8 },
  body: { textAlign: 'center' },
});
