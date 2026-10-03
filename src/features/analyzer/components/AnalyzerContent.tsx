import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton } from '@/components/ui/BackButton';
import { RoundButton } from '@/components/ui/RoundButton';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { useAnalyzer } from '../hooks/useAnalyzer';
import { AnalyzerCrumbs } from './AnalyzerCrumbs';
import { SelectionCard } from './SelectionCard';
import { SunburstView } from './SunburstView';
import { TreemapView } from './TreemapView';
import { UsageLegend } from './UsageLegend';

/** Storage analyzer (AnalyzerMap artboard): treemap or donut of a folder, drill-down, legend. */
export function AnalyzerContent() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const a = useAnalyzer();
  const blocks = a.blocks ?? [];

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.ground }]}>
      <View style={[styles.bar, { paddingTop: insets.top + 16, height: insets.top + 64 }]}>
        <BackButton />
        {a.scanning ? <ActivityIndicator color={theme.colors.textSecondary} style={styles.spinner} /> : <RoundButton icon="refresh" label="Rescan" onPress={a.rescan} />}
      </View>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}>
        <View style={styles.title}>
          <Text variant="subhead" tone="tertiary" tabular>
            {a.status}
          </Text>
          <Text variant="largeTitle" accessibilityRole="header">
            Analyzer
          </Text>
        </View>
        <AnalyzerCrumbs crumbs={a.crumbs} onCrumb={a.goTo} levelBytes={a.level.bytes} view={a.view} onView={a.setView} />
        {!a.blocks ? (
          <ActivityIndicator color={theme.colors.textSecondary} style={styles.loading} />
        ) : blocks.length === 0 ? (
          <Text variant="callout" tone="tertiary">
            Nothing takes space here.
          </Text>
        ) : a.view === 'treemap' ? (
          <TreemapView blocks={blocks} total={a.level.bytes} selected={a.selected} onSelect={a.select} />
        ) : (
          <SunburstView blocks={blocks} total={a.level.bytes} levelName={a.level.name} selected={a.selected} onSelect={a.select} rings={a.rings} />
        )}
        {a.selected && <SelectionCard block={a.selected} total={a.level.bytes} levelName={a.level.name} onOpen={a.open} />}
        {a.legend && <UsageLegend rows={a.legend} />}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  bar: { paddingLeft: 8, paddingRight: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  spinner: { width: 40, height: 40 },
  content: { paddingHorizontal: 20, gap: 14 },
  title: { paddingTop: 10, gap: 4 },
  loading: { height: 420 },
});
