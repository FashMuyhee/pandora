import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton } from '@/components/ui/BackButton';
import { Icon } from '@/components/ui/Icon';
import { RoundButton } from '@/components/ui/RoundButton';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { SORT_LABELS, type AppSort } from '../constants';

/** Props for `AppsTopBar`. */
export interface AppsTopBarProps {
  onSearch: () => void;
  sort: AppSort;
  onSort: () => void;
}

/** Back, search and the sort chip (cycles Size → Name → Recent). */
export function AppsTopBar({ onSearch, sort, onSort }: AppsTopBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: insets.top + 16, height: insets.top + 64 }]}>
      <BackButton />
      <View style={styles.right}>
        <RoundButton icon="search" label="Search apps" onPress={onSearch} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Sort by ${SORT_LABELS[sort].toLowerCase()}`}
          onPress={onSort}
          style={[styles.sort, { backgroundColor: theme.colors.control }]}
        >
          <Icon name="arrowDown" size={14} color={theme.colors.text} strokeWidth={2} />
          <Text variant="callout">{SORT_LABELS[sort]}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { paddingLeft: 8, paddingRight: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  right: { flexDirection: 'row', gap: 6 },
  sort: { height: 40, paddingHorizontal: 14, borderRadius: 20, flexDirection: 'row', alignItems: 'center', gap: 6 },
});
