import { View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Accent check + line, used for the promises on onboarding steps. */
export function Checklist({ items }: { items: string[] }) {
  const theme = useTheme();
  return (
    <View style={{ gap: 10, marginTop: 20 }}>
      {items.map((item) => (
        <View key={item} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Icon name="check" size={18} color={theme.colors.accent} strokeWidth={2.2} />
          <Text variant="bodyRegular" style={{ fontSize: 14, flexShrink: 1 }}>
            {item}
          </Text>
        </View>
      ))}
    </View>
  );
}
