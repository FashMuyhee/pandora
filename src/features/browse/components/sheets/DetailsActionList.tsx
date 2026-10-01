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
  /** Row height in px (default 52; the Actions sheet uses 50). */
  minHeight?: number;
}

/**
 * Menu of actions in a sheet; each shows its hint or a chevron. Destructive actions are red;
 * disabled ones are dimmed and not pressable.
 */
export function DetailsActionList({ actions, onRun, minHeight = 52 }: DetailsActionListProps) {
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
            leading={<Icon name={a.icon} size={20} color={a.destructive ? theme.colors.danger : theme.colors.text} />}
            tone={a.destructive ? 'danger' : 'default'}
            dimmed={a.disabled}
            trailing={
              a.hint ? (
                <Text variant="callout" tone="tertiary">
                  {a.hint}
                </Text>
              ) : undefined
            }
            chevron={!a.hint && !a.disabled}
            minHeight={minHeight}
            last={i === actions.length - 1}
            onPress={a.disabled ? undefined : () => onRun(a)}
          />
        ))}
      </Group>
    </View>
  );
}
