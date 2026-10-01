import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Back chevron, optional breadcrumb, large title, then sections (Settings artboards). */
export function SettingsScaffold({ title, parent, children }: { title: string; parent?: string; children: ReactNode }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.ground }}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}>
        <View style={{ paddingTop: insets.top + 16, paddingLeft: 8, height: insets.top + 64, justifyContent: 'center' }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={() => router.back()}
            style={({ pressed }) => ({
              width: 44,
              height: 44,
              borderRadius: 22,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: pressed ? theme.colors.pressed : 'transparent',
            })}
          >
            <Icon name="back" size={22} color={theme.colors.text} strokeWidth={1.9} />
          </Pressable>
        </View>
        <View style={{ paddingHorizontal: 20, paddingTop: 6 }}>
          {parent && (
            <Pressable accessibilityRole="link" onPress={() => router.back()} hitSlop={8}>
              <Text variant="subhead" tone="tertiary">
                {parent}
              </Text>
            </Pressable>
          )}
          <Text variant="largeTitle" accessibilityRole="header" style={{ marginTop: parent ? 4 : 0 }}>
            {title}
          </Text>
        </View>
        <View style={{ paddingHorizontal: 20, paddingTop: 22, gap: 24 }}>{children}</View>
      </ScrollView>
    </View>
  );
}

export function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View accessibilityLabel={title}>
      <Text variant="callout" tone="tertiary" accessibilityRole="header" style={{ marginHorizontal: 4, marginBottom: 8 }}>
        {title}
      </Text>
      {children}
    </View>
  );
}
