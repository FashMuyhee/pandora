import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/controls';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { countSafItems, initialUriFor, pickFolder } from '@/features/access/saf';
import { useStorageAccess } from '@/features/access/useStorageAccess';
import { StepCounter } from '@/features/onboarding/StepCounter';
import { formatCount } from '@/lib/format';
import { useTheme } from '@/theme';

const SUGGESTED = ['Documents', 'Pictures', 'Music'];

/** Choose folders (ChooseFolders.dc.html): the SAF fallback when All files access is declined. */
export default function ChooseFoldersScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { folders, setFolders } = useStorageAccess();
  const n = folders.length;

  const counts = useMemo(() => Object.fromEntries(folders.map((f) => [f.uri, countSafItems(f.uri)])), [folders]);

  const add = async (startAt?: string) => {
    const picked = await pickFolder(startAt);
    if (!picked) return;
    setFolders((prev) => (prev.some((f) => f.uri === picked.uri) ? prev : [picked, ...prev]));
  };
  const suggested = SUGGESTED.filter((name) => !folders.some((f) => f.name === name));

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.ground, paddingTop: insets.top + 16, paddingBottom: insets.bottom + 28 }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, flexGrow: 1 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginLeft: -12 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={() => router.back()}
            style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
          >
            <Icon name="back" size={22} color={theme.colors.text} strokeWidth={1.9} />
          </Pressable>
          <StepCounter step={2} />
        </View>

        <Text variant="largeTitle" style={{ fontSize: 32, lineHeight: 36, marginTop: 12 }} accessibilityRole="header">
          Choose folders
        </Text>
        <Text variant="bodyRegular" tone="secondary" style={{ lineHeight: 22, marginTop: 10 }}>
          No problem. Pandora will only see the folders you pick. You can switch to All files access later in Settings.
        </Text>

        {suggested.length > 0 && (
          <>
            <Text variant="callout" tone="secondary" style={{ marginTop: 22, fontFamily: theme.type.label.fontFamily }}>
              Suggested
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
              {suggested.map((name) => (
                <Pressable
                  key={name}
                  accessibilityRole="button"
                  accessibilityLabel={`Grant ${name}`}
                  onPress={() => add(initialUriFor(name))}
                  style={({ pressed }) => ({
                    height: 38,
                    paddingLeft: 10,
                    paddingRight: 14,
                    borderRadius: 19,
                    borderWidth: 1,
                    borderColor: theme.colors.border,
                    backgroundColor: pressed ? theme.colors.surfaceRaised : theme.colors.surface,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                  })}
                >
                  <Icon name="plus" size={16} color={theme.colors.text} strokeWidth={2} />
                  <Text variant="body" style={{ fontSize: 14 }}>
                    {name}
                  </Text>
                </Pressable>
              ))}
            </View>
          </>
        )}

        <View style={{ marginTop: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Text variant="callout" tone="secondary" style={{ fontFamily: theme.type.label.fontFamily }}>
            Granted
          </Text>
          <Text variant="mono" tone="tertiary">
            {n === 1 ? '1 folder' : `${n} folders`}
          </Text>
        </View>
        <View
          style={{
            marginTop: 10,
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderWidth: 1,
            borderRadius: theme.radius.card,
            overflow: 'hidden',
          }}
        >
          {n === 0 ? (
            <Text variant="bodyRegular" tone="tertiary" style={{ padding: 18, fontSize: 14, borderBottomWidth: 1, borderBottomColor: theme.colors.separator }}>
              No folders yet. Pick one above or add your own.
            </Text>
          ) : (
            folders.map((f) => {
              const count = counts[f.uri] ?? -1;
              return (
                <View
                  key={f.uri}
                  style={{
                    height: 68,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 14,
                    paddingLeft: 16,
                    paddingRight: 8,
                    borderBottomWidth: 1,
                    borderBottomColor: theme.colors.separator,
                  }}
                >
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 12,
                      backgroundColor: theme.colors.kinds.folder.bg,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon name="folder" color={theme.colors.kinds.folder.fg} />
                  </View>
                  <View style={{ flex: 1, gap: 3 }}>
                    <Text variant="body" style={{ fontFamily: theme.type.label.fontFamily }} numberOfLines={1}>
                      {f.name}
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: count >= 0 ? theme.colors.success : theme.colors.danger }} />
                      <Text variant="caption" tone="tertiary">
                        {count >= 0 ? 'Internal · ' : 'Access lost'}
                      </Text>
                      {count >= 0 && (
                        <Text variant="mono" tone="tertiary">
                          {count === 1 ? '1 item' : `${formatCount(count)} items`}
                        </Text>
                      )}
                    </View>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${f.name}`}
                    onPress={() => setFolders((prev) => prev.filter((x) => x.uri !== f.uri))}
                    style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }}
                  >
                    <Icon name="close" size={18} color={theme.colors.textTertiary} strokeWidth={1.9} />
                  </Pressable>
                </View>
              );
            })
          )}
          <Pressable
            accessibilityRole="button"
            onPress={() => add()}
            style={({ pressed }) => ({
              height: 64,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 14,
              paddingHorizontal: 16,
              backgroundColor: pressed ? theme.colors.pressed : 'transparent',
            })}
          >
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                borderWidth: 1.5,
                borderStyle: 'dashed',
                borderColor: theme.colors.accentInk,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="plus" size={18} color={theme.colors.accent} strokeWidth={2} />
            </View>
            <Text variant="body" color={theme.colors.accent} style={{ fontFamily: theme.type.label.fontFamily }}>
              Add a folder
            </Text>
          </Pressable>
        </View>

        <Text variant="caption" tone="tertiary" style={{ marginTop: 14, marginHorizontal: 4, lineHeight: 17 }}>
          Clean and Analyzer only look inside these folders. Categories like Photos and Videos still work.
        </Text>

        <View style={{ marginTop: 'auto', paddingTop: 16, gap: 6 }}>
          <Button
            label={n === 0 ? 'Continue without folders' : n === 1 ? 'Continue with 1 folder' : `Continue with ${n} folders`}
            height={58}
            color={n === 0 ? theme.colors.textSecondary : undefined}
            onPress={() => router.push('/onboarding/notifications')}
          />
          <Button label="Try All files access again" variant="plain" height={48} onPress={() => router.back()} />
        </View>
      </ScrollView>
    </View>
  );
}
