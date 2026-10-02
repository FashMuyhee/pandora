import { StyleSheet, View } from 'react-native';

import { BackButton } from '@/components/ui/BackButton';
import { Text } from '@/components/ui/Text';

import { VIEWER_COLORS } from '../constants';

/** Props for `ViewerTopBar`. */
export interface ViewerTopBarProps {
  name: string;
  /** "25 Sep 2026, 17:42"; empty while unknown. */
  date: string;
  /** "6 / 112". */
  position: string;
}

/** Viewer top bar: back, file name with its date, and the position in the folder. */
export function ViewerTopBar({ name, date, position }: ViewerTopBarProps) {
  return (
    <View style={styles.row}>
      <BackButton color={VIEWER_COLORS.text} />
      <View style={styles.title}>
        <Text variant="headline" numberOfLines={1} color={VIEWER_COLORS.text} style={styles.name}>
          {name}
        </Text>
        {!!date && (
          <Text variant="caption" color={VIEWER_COLORS.textSecondary}>
            {date}
          </Text>
        )}
      </View>
      <Text variant="mono" color={VIEWER_COLORS.textSecondary}>
        {position}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 8, paddingRight: 16 },
  title: { flex: 1 },
  name: { fontSize: 15 },
});
