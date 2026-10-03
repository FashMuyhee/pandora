import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton } from '@/components/ui/BackButton';
import { RoundButton } from '@/components/ui/RoundButton';
import { Text } from '@/components/ui/Text';
import { openCollection } from '@/lib/navigation';
import { useTheme } from '@/theme';

import { useAnalyzer } from '../hooks/useAnalyzer';
import { AnalyzerSection } from './AnalyzerSection';
import { AnalyzerStorage } from './AnalyzerStorage';
import { BiggestFiles } from './BiggestFiles';
import { BiggestFolders } from './BiggestFolders';
import { MapViewToggle } from './MapViewToggle';
import { SelectionCard } from './SelectionCard';
import { SpaceBreakdown } from './SpaceBreakdown';
import { SunburstView } from './SunburstView';
import { TreemapView } from './TreemapView';

/**
 * Storage analyzer: what's using space by type, the folders where it sits, the biggest files,
 * and a one-level map of internal storage. Everything opens in Files; nothing drills down here.
 */
export function AnalyzerContent() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const a = useAnalyzer();
  const loading = <ActivityIndicator color={theme.colors.textSecondary} style={styles.loading} />;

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
        <AnalyzerStorage used={a.used} free={a.free} total={a.total} scan={a.scan} />

        <AnalyzerSection title="What's using space" note="Tap a type to see its files">
          {a.breakdown ? <SpaceBreakdown rows={a.breakdown} /> : loading}
        </AnalyzerSection>

        <AnalyzerSection title="Biggest folders" note="Where the space actually sits">
          {a.folders ? <BiggestFolders folders={a.folders} /> : loading}
        </AnalyzerSection>

        <AnalyzerSection title="Biggest files" action={{ label: 'See all', onPress: () => openCollection('large') }}>
          {a.files ? <BiggestFiles files={a.files} /> : loading}
        </AnalyzerSection>

        <AnalyzerSection title="Map" note="Internal storage, one level" accessory={<MapViewToggle view={a.view} onView={a.setView} />}>
          {!a.blocks ? (
            loading
          ) : a.view === 'treemap' ? (
            <TreemapView blocks={a.blocks} total={a.mapBytes} selected={a.selected} onSelect={a.select} />
          ) : (
            <SunburstView blocks={a.blocks} total={a.mapBytes} levelName="Internal" selected={a.selected} onSelect={a.select} rings={a.rings} />
          )}
          {a.selected && <SelectionCard block={a.selected} total={a.mapBytes} levelName="Internal" onOpen={a.open} />}
        </AnalyzerSection>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  bar: { paddingLeft: 8, paddingRight: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  spinner: { width: 40, height: 40 },
  content: { paddingHorizontal: 20, gap: 28 },
  title: { paddingTop: 10, gap: 4, marginBottom: -12 },
  loading: { height: 120 },
});
