import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { ScreenTitle } from '@/components/ui/ScreenTitle';
import { plural } from '@/lib/format';
import { useTheme } from '@/theme';

import { useSafCounts } from '../hooks/useSafCounts';
import { useStorageAccess } from '../hooks/useStorageAccess';
import { AllFilesPromoCard } from './AllFilesPromoCard';
import { GrantedFolderList } from './GrantedFolderList';

/** Files tab without All files access: the picked folders, a promo for full access, and "Add". */
export function GrantedFoldersView() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { folders, requestAllFiles, pickAndAddFolder } = useStorageAccess();
  const counts = useSafCounts(folders);
  const n = folders.length;

  return (
    <ScrollView
      style={{ backgroundColor: theme.colors.ground }}
      contentContainerStyle={{
        paddingTop: insets.top + 26,
        paddingHorizontal: theme.space.gutter,
        paddingBottom: insets.bottom + theme.size.dockHeight + 64,
        gap: 18,
      }}
    >
      <ScreenTitle title="Files" subtitle={n ? plural(n, 'picked folder') : 'No access yet'} />
      <AllFilesPromoCard onAllow={requestAllFiles} />
      <GrantedFolderList folders={folders} counts={counts} />
      <Button label="Add a folder" variant="secondary" icon="plus" onPress={() => pickAndAddFolder()} />
    </ScrollView>
  );
}
