import { StatusBar } from 'expo-status-bar';
import { useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Toast } from '@/components/feedback/Toast';
import type { SheetHandle } from '@/components/sheet/Sheet';
import { EntryInfoSheet } from '@/features/browse/components/sheets/EntryInfoSheet';
import { isVaultCopy } from '@/features/vault/utils/vaultPaths';
import { formatDateTime } from '@/lib/format';

import { VIEWER_COLORS } from '../constants';
import { useImageViewer } from '../hooks/useImageViewer';
import { viewerActionsFor } from '../utils/viewerActions';
import { ImagePager } from './ImagePager';
import { ViewerActionBar } from './ViewerActionBar';
import { ViewerChips } from './ViewerChips';
import { ViewerChrome } from './ViewerChrome';
import { ViewerStrip } from './ViewerStrip';
import { ViewerTopBar } from './ViewerTopBar';

/** Image viewer (Viewer artboard): swipe through a folder's pictures; tap hides the controls. */
export function ImageViewer({ path }: { path: string }) {
  const insets = useSafeAreaInsets();
  const infoSheet = useRef<SheetHandle>(null);
  const v = useImageViewer(path, infoSheet);
  const { current } = v;

  return (
    <View style={[styles.screen, { backgroundColor: VIEWER_COLORS.ground }]}>
      <StatusBar style="light" hidden={!v.chrome} />
      <ImagePager
        key={v.listKey}
        folder={v.folder}
        images={v.images}
        index={v.index}
        onIndexChange={v.setIndex}
        onTap={v.toggleChrome}
        onImageSize={v.onImageSize}
      />
      <ViewerChrome visible={v.chrome} offset={-16} style={{ top: insets.top + 8 }}>
        <ViewerTopBar
          name={current?.name ?? ''}
          date={current && current.modifiedMs > 0 ? formatDateTime(current.modifiedMs) : ''}
          position={`${v.index + 1} / ${v.images.length}`}
        />
      </ViewerChrome>
      <ViewerChrome visible={v.chrome} offset={24} style={{ bottom: insets.bottom + 24 }}>
        <View style={styles.bottom}>
          <ViewerChips chips={v.chips} />
          <ViewerStrip folder={v.folder} images={v.images} index={v.index} onPick={v.setIndex} />
          <ViewerActionBar
            actions={viewerActionsFor([
              { label: 'Share', icon: 'share', onPress: v.share },
              {
                label: v.favourite ? 'Remove from favourites' : 'Add to favourites',
                icon: 'heart',
                active: v.favourite,
                onPress: v.toggleFavourite,
              },
              { label: 'Open with', icon: 'openWith', onPress: v.openWith },
              { label: 'Details', icon: 'info', onPress: v.showDetails },
              { label: 'Move to Trash', icon: 'trash', onPress: v.trash, destructive: true },
            ], isVaultCopy(path))}
          />
        </View>
      </ViewerChrome>
      <EntryInfoSheet ref={infoSheet} target={current ? { entry: current, path: v.currentPath } : null} />
      <Toast message={v.toast} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bottom: { gap: 16 },
});
