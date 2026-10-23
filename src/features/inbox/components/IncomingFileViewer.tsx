import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton } from '@/components/ui/BackButton';
import { ArchiveBrowser } from '@/features/archives/components/ArchiveBrowser';
import { isBrowsableArchive } from '@/features/archives/utils/archiveTree';
import { FileViewer } from '@/features/viewer/components/FileViewer';
import { ViewerLoading } from '@/features/viewer/components/ViewerLoading';
import { ViewerUnavailable } from '@/features/viewer/components/ViewerUnavailable';
import { useTheme } from '@/theme';

import { useIncomingFile } from '../hooks/useIncomingFile';

/** Props for `IncomingFileViewer`. */
export interface IncomingFileViewerProps {
  /** content:// or file:// URI another app sent. */
  uri: string;
  /** Display name, which picks the viewer. */
  name: string;
}

/**
 * A file another app opened in Pandora by URI only: a spinner while it is copied somewhere
 * readable, then the viewer (or archive browser) for it, all on the same screen. A back button
 * stays reachable while it loads or when it can't be read.
 */
export function IncomingFileViewer({ uri, name }: IncomingFileViewerProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const file = useIncomingFile(uri, name);
  if (file.status === 'ready') return isBrowsableArchive(name) ? <ArchiveBrowser path={file.path} /> : <FileViewer path={file.path} />;
  return (
    <View style={[styles.fill, { backgroundColor: theme.colors.ground, paddingTop: insets.top }]}>
      <View style={styles.bar}>
        <BackButton accessibilityLabel="Close" />
      </View>
      {file.status === 'loading' ? (
        <ViewerLoading label={`Opening ${name}…`} />
      ) : (
        <ViewerUnavailable title="Can't open this file" message="The app that sent it didn't let Pandora read it." />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  bar: { paddingHorizontal: 8, paddingVertical: 6 },
});
