import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton } from '@/components/ui/BackButton';
import { RoundButton } from '@/components/ui/RoundButton';

/** Props for `FolderTopBar`. */
export interface FolderTopBarProps {
  /** Root folders have no back button. */
  showBack: boolean;
  onSearch: () => void;
  onViewOptions: () => void;
  onMore: () => void;
}

/** Folder screen top bar: back on the left; search, view options and more on the right. */
export function FolderTopBar({ showBack, onSearch, onViewOptions, onMore }: FolderTopBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: insets.top + 16, height: insets.top + 64 }]}>
      {showBack ? <BackButton /> : <View style={styles.spacer} />}
      <View style={styles.actions}>
        <RoundButton icon="search" label="Search in folder" onPress={onSearch} />
        <RoundButton icon="viewOptions" label="View options" onPress={onViewOptions} />
        <RoundButton icon="more" label="Folder details and actions" onPress={onMore} strokeWidth={2.6} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { paddingLeft: 8, paddingRight: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  spacer: { width: 44 },
  actions: { flexDirection: 'row', gap: 6 },
});
