import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { useStorageAccess } from '@/features/access/hooks/useStorageAccess';
import { Checklist } from '@/features/onboarding/components/Checklist';
import { OnboardingHeading } from '@/features/onboarding/components/OnboardingHeading';
import { OnboardingPage } from '@/features/onboarding/components/OnboardingPage';
import { OnboardingTopBar } from '@/features/onboarding/components/OnboardingTopBar';
import { PhotoStack } from '@/features/onboarding/components/PhotoStack';
import { StatusBanner } from '@/features/onboarding/components/StatusBanner';
import { ACCESS_PROMISES } from '@/features/onboarding/constants';
import { useTheme } from '@/theme';

/**
 * Storage access, step 2 of 3 (Onboarding.dc.html). Opens the system All files access page;
 * the screen flips to the granted state when the user returns.
 */
export default function AccessScreen() {
  const theme = useTheme();
  const { allFiles, requestAllFiles } = useStorageAccess();

  return (
    <OnboardingPage>
      <OnboardingTopBar step={2} />
      <PhotoStack badge={allFiles ? 'check' : 'folderCheck'} badgeColor={allFiles ? '#16A34A' : theme.isDark ? '#1F1F24' : '#0A0A0C'} />
      <OnboardingHeading
        marginTop={40}
        title="Every file, one calm place."
        body="Pandora needs “All files access” to browse, copy and clean every folder on this phone and your SD card."
      />
      <Checklist items={ACCESS_PROMISES} />
      <View style={styles.footer}>
        {allFiles ? (
          <>
            <Button label="Continue" height={58} onPress={() => router.push('/onboarding/notifications')} />
            <StatusBanner label="All files access is on" />
          </>
        ) : (
          <>
            <Button label="Allow all files access" height={58} onPress={requestAllFiles} />
            <Button label="Choose folders instead" variant="plain" height={48} onPress={() => router.push('/onboarding/folders')} />
          </>
        )}
      </View>
    </OnboardingPage>
  );
}

const styles = StyleSheet.create({
  footer: { marginTop: 'auto', gap: 6 },
});
