import { router } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Touchable } from '@/components/ui/controls';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { countSafItems, pickFolder } from '@/features/access/saf';
import { primaryRoot, useStorageAccess } from '@/features/access/useStorageAccess';
import { FolderBrowser } from '@/features/browse/FolderBrowser';
import { formatCount } from '@/lib/format';
import { useTheme } from '@/theme';

/**
 * Files tab root. With All files access it browses internal storage; with picker grants it lists
 * the granted folders; with neither it asks for access.
 */
export default function FilesRoot() {
  const { mode } = useStorageAccess();
  if (mode === 'all') return <FolderBrowser location={{ kind: 'posix', path: primaryRoot() }} isRoot title="Internal storage" />;
  return <GrantedFolders />;
}

function GrantedFolders() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { folders, setFolders, requestAllFiles } = useStorageAccess();
  const counts = useMemo(() => Object.fromEntries(folders.map((f) => [f.uri, countSafItems(f.uri)])), [folders]);

  const add = async () => {
    const picked = await pickFolder();
    if (picked) setFolders((prev) => (prev.some((f) => f.uri === picked.uri) ? prev : [picked, ...prev]));
  };

  return (
    <ScrollView
      style={{ backgroundColor: theme.colors.ground }}
      contentContainerStyle={{
        paddingTop: insets.top + 26,
        paddingHorizontal: theme.space.gutter,
        paddingBottom: insets.bottom + theme.size.dockHeight + 64,
        gap: 18,
      }}
    >
      <View style={{ gap: 2 }}>
        <Text variant="largeTitle" accessibilityRole="header">
          Files
        </Text>
        <Text variant="subhead" tone="secondary">
          {folders.length ? `${folders.length} picked ${folders.length === 1 ? 'folder' : 'folders'}` : 'No access yet'}
        </Text>
      </View>

      <View
        style={{
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderWidth: 1,
          borderRadius: theme.radius.card,
          padding: 16,
          gap: 10,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: theme.colors.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="folderCheck" size={18} color={theme.colors.accent} />
          </View>
          <Text variant="headline" style={{ flex: 1 }}>
            Browse every folder
          </Text>
        </View>
        <Text variant="subhead" tone="secondary" style={{ lineHeight: 19 }}>
          Turn on All files access to browse, copy and clean everything on this phone and your SD card.
        </Text>
        <Button label="Allow all files access" onPress={requestAllFiles} />
      </View>

      {folders.length > 0 && (
        <View style={{ backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderWidth: 1, borderRadius: theme.radius.card, overflow: 'hidden' }}>
          {folders.map((f, i) => {
            const count = counts[f.uri] ?? -1;
            return (
              <Touchable
                key={f.uri}
                accessibilityRole="button"
                onPress={() => router.push({ pathname: '/files/folder', params: { uri: f.uri, name: f.name } })}
                style={{
                  height: 64,
                  paddingHorizontal: 16,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 14,
                  borderBottomWidth: i === folders.length - 1 ? 0 : 1,
                  borderBottomColor: theme.colors.separator,
                }}
              >
                <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: theme.colors.kinds.folder.bg, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="folder" color={theme.colors.kinds.folder.fg} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text variant="body" numberOfLines={1}>
                    {f.name}
                  </Text>
                  <Text variant="caption" tone="tertiary">
                    {count >= 0 ? `${formatCount(count)} items` : 'Access lost. Pick it again.'}
                  </Text>
                </View>
                <Icon name="chevronRight" size={16} color={theme.colors.textTertiary} strokeWidth={2} />
              </Touchable>
            );
          })}
        </View>
      )}

      <Button label="Add a folder" variant="secondary" icon="plus" onPress={add} />
    </ScrollView>
  );
}
