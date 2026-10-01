import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';

import type { DetailsTarget } from '../../types';
import { detailsSubtitle } from '../../utils/details';
import { EntryThumb } from '../entries/EntryThumb';

/** Thumb, name and one-line summary at the top of the details sheet. */
export function DetailsHeader({ target }: { target: DetailsTarget }) {
  return (
    <View style={styles.row}>
      <EntryThumb entry={target.entry} path={target.path} size={52} radius={14} />
      <View style={styles.text}>
        <Text variant="headline" numberOfLines={2}>
          {target.entry.name}
        </Text>
        <Text variant="mono" tone="tertiary">
          {detailsSubtitle(target)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  text: { flex: 1, gap: 2 },
});
