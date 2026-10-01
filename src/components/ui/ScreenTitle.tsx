import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Text } from './Text';

/** Large title + subtitle header used by Tools, Clean and Files. */
export function ScreenTitle({ title, subtitle, accessory }: { title: string; subtitle?: string; accessory?: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
      <View style={{ gap: 2, flexShrink: 1 }}>
        <Text variant="largeTitle" accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? (
          <Text variant="subhead" tone="secondary">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {accessory}
    </View>
  );
}
