import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Toast } from '@/components/feedback/Toast';
import { OverlaySlot } from '@/components/layout/OverlaySlot';
import { BackButton } from '@/components/ui/BackButton';
import { RoundButton } from '@/components/ui/RoundButton';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { useAppDetail } from '../hooks/useAppDetail';
import { AppActionList } from './AppActionList';
import { AppFacts } from './AppFacts';
import { AppIconView } from './AppIconView';
import { AppStorageCard } from './AppStorageCard';

/** One installed app (AppDetail artboard): storage split, backup, settings, uninstall, dates. */
export function AppDetail({ pkg }: { pkg: string }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const d = useAppDetail(pkg);
  const app = d.app;
  return (
    <View style={[styles.root, { backgroundColor: theme.colors.ground }]}>
      <View style={[styles.bar, { paddingTop: insets.top + 16, height: insets.top + 64 }]}>
        <BackButton />
        {app && <RoundButton icon="share" label="Share APK" onPress={d.share} />}
      </View>
      {app ? (
        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}>
          <View style={styles.header}>
            <AppIconView pkg={pkg} size={64} />
            <View style={styles.titles}>
              <Text variant="largeTitle" accessibilityRole="header" numberOfLines={2} style={styles.title}>
                {app.label}
              </Text>
              <Text variant="mono" tone="secondary" numberOfLines={1}>
                {app.packageName}
                {app.versionName ? ` · v${app.versionName}` : ''}
              </Text>
            </View>
          </View>
          <AppStorageCard app={app} onClearCache={d.openSettings} />
          <AppActionList
            backupState={d.backupState}
            backupPath={d.backupPath}
            split={app.splitCount > 0}
            onBackup={d.backup}
            onSettings={d.openSettings}
            onUninstall={d.uninstall}
          />
          <AppFacts app={app} />
        </ScrollView>
      ) : (
        <Text variant="callout" tone="tertiary" style={styles.loading}>
          Reading app details…
        </Text>
      )}
      <OverlaySlot>
        <Toast message={d.toast} />
      </OverlaySlot>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  bar: { paddingLeft: 8, paddingRight: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  content: { paddingHorizontal: 20, paddingTop: 14, gap: 12 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 10 },
  titles: { flex: 1, minWidth: 0, gap: 4 },
  title: { fontSize: 28, lineHeight: 32, letterSpacing: -1 },
  loading: { padding: 20 },
});
