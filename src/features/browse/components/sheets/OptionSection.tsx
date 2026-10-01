import type { ReactNode } from 'react';
import { View } from 'react-native';

import { SectionLabel } from '@/components/ui/SectionLabel';

/** Labelled block in the View options sheet ("Layout", "Sort by", ...). */
export function OptionSection({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <SectionLabel variant="plain">{label}</SectionLabel>
      {children}
    </View>
  );
}
