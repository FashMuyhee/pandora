import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Text } from './Text';

/** Props for `ScreenTitle`. */
export interface ScreenTitleProps {
  title: string;
  subtitle?: string;
  /** Control shown at the top-right (e.g. a view toggle). */
  accessory?: ReactNode;
}

/** Large title + subtitle header used by Tools, Clean and Files. */
export function ScreenTitle({ title, subtitle, accessory }: ScreenTitleProps) {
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
