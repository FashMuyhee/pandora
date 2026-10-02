import { Group } from '@/components/ui/Group';
import { Icon } from '@/components/ui/Icon';
import { ListRow } from '@/components/ui/ListRow';
import { openCollection, openDuplicates } from '@/lib/navigation';
import { useTheme } from '@/theme';

/** What the Clean tab offers today: Large files and Duplicates; the junk scan arrives later in M4. */
export function CleanList() {
  const theme = useTheme();
  return (
    <Group>
      <ListRow
        title="Large files"
        subtitle="Files over 100 MB, biggest first"
        leading={<Icon name="largeFiles" color={theme.colors.text} />}
        chevron
        onPress={() => openCollection('large')}
      />
      <ListRow
        title="Duplicates"
        subtitle="Identical files, compared byte for byte"
        leading={<Icon name="duplicates" color={theme.colors.text} />}
        chevron
        onPress={openDuplicates}
        last
      />
    </Group>
  );
}
