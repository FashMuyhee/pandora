import { View } from 'react-native';

import { Group } from '@/components/ui/Group';
import { Icon } from '@/components/ui/Icon';
import { ListRow } from '@/components/ui/ListRow';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import type { DetailsAction } from '../../types';

/** Props for `DetailsActionList`. */
export interface DetailsActionListProps {
  actions: DetailsAction[];
  /** Called with the tapped action (the sheet runs it after closing). */
  onRun: (action: DetailsAction) => void;
}

/** Menu of actions in the details sheet; each shows its hint, or a chevron. */
export function DetailsActionList({ actions, onRun }: DetailsActionListProps) {
  const theme = useTheme();
  return (
    <View accessibilityRole="menu">
      <Group bordered={false}>
        {actions.map((a, i) => (
          <ListRow
            key={a.label}
            title={a.label}
            accessibilityRole="menuitem"
            accessibilityLabel={a.hint ? `${a.label}, ${a.hint}` : a.label}
            leading={<Icon name={a.icon} size={20} color={theme.colors.text} />}
            trailing={
              a.hint ? (
                <Text variant="callout" tone="tertiary">
                  {a.hint}
                </Text>
              ) : undefined
            }
            chevron={!a.hint}
            minHeight={52}
            last={i === actions.length - 1}
            onPress={() => onRun(a)}
          />
        ))}
      </Group>
    </View>
  );
}
