import { router } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/controls';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useStorageAccess } from '@/features/access/useStorageAccess';
import { Checklist } from '@/features/onboarding/Checklist';
import { finishOnboarding } from '@/features/onboarding/finish';
import { PhotoStack } from '@/features/onboarding/PhotoStack';
import { StepCounter } from '@/features/onboarding/StepCounter';
import { useTheme } from '@/theme';

/**
 * Storage access, step 2 of 3 (Onboarding.dc.html, "Every file, one calm place."). Opens the
 * system All files access page; the screen flips to the granted state when the user returns.
 */
export default function AccessScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { allFiles, requestAllFiles } = useStorageAccess();

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.colors.ground,
        paddingTop: insets.top + 20,
        paddingBottom: insets.bottom + 28,
        paddingHorizontal: 24,
      }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 36 }}>
        <StepCounter step={2} />
        <Button label="Skip" variant="plain" height={36} onPress={finishOnboarding} />
      </View>

      <PhotoStack badge={allFiles ? 'check' : 'folderCheck'} badgeColor={allFiles ? '#16A34A' : theme.isDark ? '#1F1F24' : '#0A0A0C'} />

      <Text variant="largeTitle" style={{ fontSize: 32, lineHeight: 36, marginTop: 40 }} accessibilityRole="header">
        Every file, one calm place.
      </Text>
      <Text variant="bodyRegular" tone="secondary" style={{ fontSize: 16, lineHeight: 24, marginTop: 12 }}>
        Pandora needs “All files access” to browse, copy and clean every folder on this phone and your SD card.
      </Text>
      <Checklist
        items={['Nothing leaves your phone unless you send it', 'No ads, no tracking, no accounts', 'Deletes go to Trash first']}
      />

      <View style={{ marginTop: 'auto', gap: 6 }}>
        {allFiles ? (
          <>
            <Button label="Continue" height={58} onPress={() => router.push('/onboarding/notifications')} />
            <View
              accessibilityRole="text"
              accessibilityLiveRegion="polite"
              style={{
                height: 48,
                borderRadius: 24,
                backgroundColor: theme.colors.successSoft,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <Icon name="check" size={16} color={theme.colors.success} strokeWidth={2.6} />
              <Text variant="label" color={theme.colors.success}>
                All files access is on
              </Text>
            </View>
          </>
        ) : (
          <>
            <Button label="Allow all files access" height={58} onPress={requestAllFiles} />
            <Button label="Choose folders instead" variant="plain" height={48} onPress={() => router.push('/onboarding/folders')} />
          </>
        )}
      </View>
    </View>
  );
}
