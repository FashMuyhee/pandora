import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { IconWell } from '@/components/ui/IconWell';
import { Pill } from '@/components/ui/Pill';
import { Text } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Touchable';
import { useTheme } from '@/theme';

import type { Tool } from '../constants';

/** Grid tile for a tool; static with a "Soon" pill until the tool has a route. */
export function ToolTile({ tool }: { tool: Tool }) {
  const theme = useTheme();
  const style = [styles.tile, { borderRadius: theme.radius.card, backgroundColor: theme.colors.surface, borderColor: theme.colors.border }];
  const body = (
    <>
      <View style={styles.top}>
        <IconWell icon={tool.icon} size={36} radius={theme.radius.md} iconSize={19} background={theme.colors.surfaceRaised} color={theme.colors.text} />
        {!tool.href && <Pill label="Soon" />}
      </View>
      <View style={styles.text}>
        <Text variant="body" style={{ fontFamily: theme.type.headline.fontFamily }}>
          {tool.title}
        </Text>
        <Text variant="caption" tone="tertiary" numberOfLines={1}>
          {tool.sub}
        </Text>
      </View>
    </>
  );
  const href = tool.href;
  if (!href) {
    return (
      <View accessible accessibilityLabel={`${tool.title}, ${tool.sub}, coming soon`} style={style}>
        {body}
      </View>
    );
  }
  return (
    <Touchable accessibilityRole="button" accessibilityLabel={`${tool.title}, ${tool.sub}`} onPress={() => router.push(href)} style={style}>
      {body}
    </Touchable>
  );
}

const styles = StyleSheet.create({
  tile: { width: '48.5%', flexGrow: 1, height: 104, padding: 14, justifyContent: 'space-between', borderWidth: 1 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  text: { gap: 2 },
});
