import type { InstalledApp } from 'pandora-core';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';

import { factDate } from '../utils/apps';

/** Installed, Updated and Target SDK under the app's details. */
export function AppFacts({ app }: { app: InstalledApp }) {
  const facts = [
    { label: 'Installed', value: factDate(app.installedMs) },
    { label: 'Updated', value: factDate(app.updatedMs) },
    { label: 'Target SDK', value: String(app.targetSdk) },
  ];
  return (
    <View style={styles.grid}>
      {facts.map((f) => (
        <View key={f.label} accessible accessibilityLabel={`${f.label}: ${f.value}`} style={styles.fact}>
          <Text variant="micro" tone="tertiary">
            {f.label}
          </Text>
          <Text variant="mono">{f.value}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', gap: 8 },
  fact: { flex: 1, gap: 2 },
});
