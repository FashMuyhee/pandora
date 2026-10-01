import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { Checklist } from '@/features/onboarding/components/Checklist';
import { NotificationPreview } from '@/features/onboarding/components/NotificationPreview';
import { OnboardingHeading } from '@/features/onboarding/components/OnboardingHeading';
import { OnboardingPage } from '@/features/onboarding/components/OnboardingPage';
import { OnboardingTopBar } from '@/features/onboarding/components/OnboardingTopBar';
import { StatusBanner } from '@/features/onboarding/components/StatusBanner';
import { NOTIFICATION_PROMISES } from '@/features/onboarding/constants';
import { useNotificationPermission } from '@/features/onboarding/hooks/useNotificationPermission';
import { finishOnboarding } from '@/features/onboarding/onboarding';

/** Notifications, step 3 of 3 (NotifyPermission.dc.html). The preview cards are interactive. */
export default function NotificationsScreen() {
  const { allowed, request } = useNotificationPermission();

  return (
    <OnboardingPage>
      <OnboardingTopBar step={3} />
      <NotificationPreview />
      <OnboardingHeading
        title="Know when big copies finish."
        body="Long copies keep running while you use other apps. A notification shows their progress."
      />
      <Checklist items={NOTIFICATION_PROMISES} />
      <View style={styles.footer}>
        {allowed ? (
          <>
            <StatusBanner label="Notifications are on" variant="plain" />
            <Button label="Open Pandora" icon="arrowRight" height={58} onPress={finishOnboarding} />
          </>
        ) : (
          <>
            <Button label="Allow notifications" height={58} onPress={request} />
            <Button label="Not now" variant="plain" height={44} onPress={finishOnboarding} />
            <Text variant="caption" tone="tertiary" style={styles.note}>
              Without this, copies still run. You will see progress inside Pandora only.
            </Text>
          </>
        )}
      </View>
    </OnboardingPage>
  );
}

const styles = StyleSheet.create({
  footer: { marginTop: 'auto', gap: 6 },
  note: { textAlign: 'center', marginTop: 2 },
});
