import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Toast } from '@/components/feedback/Toast';
import { Text } from '@/components/ui/Text';
import { displayPath } from '@/features/access/utils/volumes';
import { basename, dirname } from '@/lib/files';
import { useTheme } from '@/theme';

import { PERMISSIONS_PREVIEW, useApkDetails } from '../../hooks/useApkDetails';
import { useViewerFileActions } from '../../hooks/useViewerFileActions';
import { DocumentTopBar } from '../DocumentTopBar';
import { RoundToggle } from '../RoundToggle';
import { ViewerUnavailable } from '../ViewerUnavailable';
import { ApkActions } from './ApkActions';
import { ApkHeader } from './ApkHeader';
import { ApkPermissionRow } from './ApkPermissionRow';
import { ApkSignature } from './ApkSignature';

/** APK details (ApkDetails artboard): what an APK is, what it asks for and who signed it; install or open. */
export function ApkDetails({ path }: { path: string }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const d = useApkDetails(path);
  const f = useViewerFileActions(path);
  const info = d.info;
  const perms = info?.permissions ?? [];
  const shown = d.showAll ? perms : perms.slice(0, PERMISSIONS_PREVIEW);

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.ground, paddingTop: insets.top }]}>
      <DocumentTopBar title="APK details" subtitle={d.name}>
        <RoundToggle icon="share" accessibilityLabel="Share" onPress={f.share} />
        <RoundToggle icon="openWith" accessibilityLabel="Open with" onPress={d.openWith} />
        {f.trash && <RoundToggle icon="trash" accessibilityLabel="Move to Trash" onPress={f.trash} destructive />}
      </DocumentTopBar>

      {info?.error ? (
        <ViewerUnavailable title="Can't read this APK" message="It may be damaged, incomplete or a split APK bundle." onOpenWith={d.openWith} />
      ) : info ? (
        <>
          <ScrollView contentContainerStyle={styles.content}>
            <ApkHeader info={info} fileLine={`${basename(path)} · ${displayPath(dirname(path))}`} chips={d.chips} />

            <View style={styles.section}>
              <View style={styles.sectionHead}>
                <Text variant="headline">Permissions</Text>
                <Text variant="caption" tone="tertiary">
                  {`${perms.length} requested${d.sensitiveCount ? ` · ${d.sensitiveCount} sensitive` : ''}`}
                </Text>
              </View>
              {perms.length === 0 && (
                <Text variant="subhead" tone="secondary">
                  This app asks for no permissions.
                </Text>
              )}
              {shown.map((p, i) => (
                <ApkPermissionRow key={p.name} permission={p} index={i} expanded={d.expanded.has(i)} onToggle={d.toggle} />
              ))}
              {perms.length > PERMISSIONS_PREVIEW && (
                <Text variant="label" color={theme.colors.accent} onPress={d.toggleAll} accessibilityRole="button" style={styles.more}>
                  {d.showAll ? 'Show fewer' : `Show all ${perms.length}`}
                </Text>
              )}
            </View>

            <View style={styles.section}>
              <Text variant="headline">Signature</Text>
              <ApkSignature info={info} copied={d.copied} onCopy={d.copySignature} />
            </View>
            {d.installState === 'needsPermission' && (
              <Text variant="caption" tone="secondary">
                Allow &quot;Install unknown apps&quot; for Pandora in the Settings page that opened, then tap Install again.
              </Text>
            )}
            {d.installState === 'failed' && (
              <Text variant="caption" color={theme.colors.danger}>
                Couldn&apos;t start the system installer for this APK.
              </Text>
            )}
          </ScrollView>
          <ApkActions
            installedVersion={info.installedVersion}
            sameVersion={info.installedVersion === info.versionName}
            extracting={d.extracting}
            onInstall={d.install}
            onOpen={d.open}
            onExtract={d.extract}
          />
        </>
      ) : null}
      <Toast message={f.toast ?? d.toast} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24, gap: 28 },
  section: { gap: 8 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  more: { paddingVertical: 10, paddingHorizontal: 12 },
});
