import type { ReactNode } from 'react';
import { View } from 'react-native';

import { SectionLabel } from '@/components/ui/SectionLabel';

/** Titled block on a settings page. */
export function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View accessibilityLabel={title}>
      <SectionLabel>{title}</SectionLabel>
      {children}
    </View>
  );
}
