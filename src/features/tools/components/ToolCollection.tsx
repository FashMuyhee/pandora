import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Group } from '@/components/ui/Group';
import { Icon } from '@/components/ui/Icon';
import { ListRow } from '@/components/ui/ListRow';
import { Pill } from '@/components/ui/Pill';
import { useTheme } from '@/theme';

import { TOOLS, type ToolsView } from '../constants';
import { ToolTile } from './ToolTile';

/** All tools, as a two-column grid of tiles or a grouped list. */
export function ToolCollection({ view }: { view: ToolsView }) {
  const theme = useTheme();
  if (view === 'grid') {
    return (
      <View style={styles.grid}>
        {TOOLS.map((t) => (
          <ToolTile key={t.title} tool={t} />
        ))}
      </View>
    );
  }
  return (
    <Group>
      {TOOLS.map((t, i) => {
        const href = t.href;
        return (
          <ListRow
            key={t.title}
            title={t.title}
            accessibilityLabel={href ? t.title : `${t.title}, coming soon`}
            leading={<Icon name={t.icon} color={theme.colors.text} />}
            trailing={href ? undefined : <Pill label="Soon" />}
            chevron={!!href}
            minHeight={55}
            last={i === TOOLS.length - 1}
            onPress={href ? () => router.push(href) : undefined}
          />
        );
      })}
    </Group>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
});
