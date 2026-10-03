import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton } from '@/components/ui/BackButton';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `VaultPage`. */
export interface VaultPageProps {
  title: string;
  /** Small label above the title ("Step 1 of 2"). */
  eyebrow?: string;
  /** Text under the title. */
  intro?: ReactNode;
  /** Pinned under the scrolling content (the main button). */
  footer?: ReactNode;
  children: ReactNode;
  onBack?: () => void;
}

/** Layout of the vault's setup, recovery and restore pages: back, title, body, pinned footer. */
export function VaultPage({ title, eyebrow, intro, footer, children, onBack }: VaultPageProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    // Keeps the footer button above the keyboard while the phrase is typed.
    <KeyboardAvoidingView behavior="padding" style={[styles.root, { backgroundColor: theme.colors.ground }]}>
      <View style={[styles.bar, { paddingTop: insets.top + 16, height: insets.top + 64 }]}>
        <BackButton onPress={onBack} />
      </View>
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        {eyebrow && (
          <Text variant="micro" tone="tertiary" style={styles.eyebrow}>
            {eyebrow.toUpperCase()}
          </Text>
        )}
        <Text variant="largeTitle" accessibilityRole="header">
          {title}
        </Text>
        {intro && (
          <Text variant="subhead" tone="secondary" accessibilityLiveRegion="polite" style={styles.intro}>
            {intro}
          </Text>
        )}
        {children}
      </ScrollView>
      {footer && <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>{footer}</View>}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  bar: { paddingLeft: 8, justifyContent: 'center' },
  body: { paddingHorizontal: 20, paddingTop: 6, paddingBottom: 24, gap: 14 },
  eyebrow: { letterSpacing: 1 },
  intro: { lineHeight: 19, marginTop: -4 },
  footer: { paddingHorizontal: 20, paddingTop: 10 },
});
