import { Group } from '@/components/ui/Group';
import { Icon } from '@/components/ui/Icon';
import { ListRow } from '@/components/ui/ListRow';
import { Pill } from '@/components/ui/Pill';
import { openCollection } from '@/lib/navigation';
import { useTheme } from '@/theme';

/** What the Clean tab offers today: Large files is live; the rest arrive with the rest of M4. */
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
        subtitle="Identical files"
        accessibilityLabel="Duplicates, coming soon"
        leading={<Icon name="duplicates" color={theme.colors.text} />}
        trailing={<Pill label="Soon" />}
        last
      />
    </Group>
  );
}
