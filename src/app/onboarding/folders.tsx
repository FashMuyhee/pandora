import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton } from '@/components/ui/BackButton';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { useSafCounts } from '@/features/access/hooks/useSafCounts';
import { useStorageAccess } from '@/features/access/hooks/useStorageAccess';
import { initialUriFor } from '@/features/access/utils/saf';
import { GrantedFoldersCard } from '@/features/onboarding/components/GrantedFoldersCard';
import { StepCounter } from '@/features/onboarding/components/StepCounter';
import { SuggestedFolders } from '@/features/onboarding/components/SuggestedFolders';
import { SUGGESTED_FOLDERS } from '@/features/onboarding/constants';
import { plural } from '@/lib/format';
import { useTheme } from '@/theme';

/** Choose folders (ChooseFolders.dc.html): the SAF fallback when All files access is declined. */
export default function ChooseFoldersScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { folders, pickAndAddFolder, removeFolder } = useStorageAccess();
  const counts = useSafCounts(folders);
  const n = folders.length;
  const suggested = SUGGESTED_FOLDERS.filter((name) => !folders.some((f) => f.name === name));

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.ground, paddingTop: insets.top + 16, paddingBottom: insets.bottom + 28 }}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.topBar}>
          <BackButton />
          <StepCounter step={2} />
        </View>
        <Text variant="largeTitle" style={styles.title} accessibilityRole="header">
          Choose folders
        </Text>
        <Text variant="bodyRegular" tone="secondary" style={styles.intro}>
          No problem. Pandora will only see the folders you pick. You can switch to All files access later in Settings.
        </Text>
        <SuggestedFolders names={suggested} onGrant={(name) => pickAndAddFolder(initialUriFor(name))} />
        <GrantedFoldersCard folders={folders} counts={counts} onAdd={() => pickAndAddFolder()} onRemove={removeFolder} />
        <Text variant="caption" tone="tertiary" style={styles.note}>
          Clean and Analyzer only look inside these folders. Categories like Photos and Videos still work.
        </Text>
        <View style={styles.footer}>
          <Button
            label={n === 0 ? 'Continue without folders' : `Continue with ${plural(n, 'folder')}`}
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

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, flexGrow: 1 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginLeft: -12 },
  title: { fontSize: 32, lineHeight: 36, marginTop: 12 },
  intro: { lineHeight: 22, marginTop: 10 },
  note: { marginTop: 14, marginHorizontal: 4, lineHeight: 17 },
  footer: { marginTop: 'auto', paddingTop: 16, gap: 6 },
});
