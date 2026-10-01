import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton } from '@/components/ui/BackButton';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `SettingsScaffold`. */
export interface SettingsScaffoldProps {
  title: string;
  /** Parent screen name, shown as a tappable breadcrumb above the title. */
  parent?: string;
  /** `SettingsSection`s. */
  children: ReactNode;
}

/** Settings page layout: back chevron, optional breadcrumb, large title, then sections. */
export function SettingsScaffold({ title, parent, children }: SettingsScaffoldProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.ground }}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}>
        <View style={[styles.topBar, { paddingTop: insets.top + 16, height: insets.top + 64 }]}>
          <BackButton />
        </View>
        <View style={styles.titles}>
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
        <View style={styles.sections}>{children}</View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: { paddingLeft: 8, justifyContent: 'center' },
  titles: { paddingHorizontal: 20, paddingTop: 6 },
  sections: { paddingHorizontal: 20, paddingTop: 22, gap: 24 },
});
