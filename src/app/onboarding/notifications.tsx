import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { PermissionsAndroid, Platform, Pressable, View } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/controls';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { Checklist } from '@/features/onboarding/Checklist';
import { finishOnboarding } from '@/features/onboarding/finish';
import { StepCounter } from '@/features/onboarding/StepCounter';
import { useTheme } from '@/theme';

type Job = 'running' | 'paused' | 'cancelled';

const JOBS: Record<Job, { title: string; meta: string }> = {
  running: { title: 'Copying 128 photos to SD card', meta: '42% · 38 MB/s · 1 min left' },
  paused: { title: 'Paused · 128 photos to SD card', meta: '42% · 2.1 of 5.0 GB' },
  cancelled: { title: 'Copy cancelled', meta: '54 of 128 photos copied' },
};

const NEEDS_RUNTIME_PERMISSION = Platform.OS === 'android' && Number(Platform.Version) >= 33;

async function hasPermission(): Promise<boolean> {
  if (!NEEDS_RUNTIME_PERMISSION) return true;
  return PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
}

/** Notifications, step 3 of 3 (NotifyPermission.dc.html). The preview cards are interactive. */
export default function NotificationsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [allowed, setAllowed] = useState(false);
  const [job, setJob] = useState<Job>('running');

  useEffect(() => {
    hasPermission().then(setAllowed);
  }, []);

  const allow = async () => {
    if (!NEEDS_RUNTIME_PERMISSION) return setAllowed(true);
    const result = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
    setAllowed(result === PermissionsAndroid.RESULTS.GRANTED);
  };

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
        <StepCounter step={3} />
        <Button label="Skip" variant="plain" height={36} onPress={finishOnboarding} />
      </View>

      <NotificationPreview job={job} setJob={setJob} />

      <Text variant="largeTitle" style={{ fontSize: 32, lineHeight: 36, marginTop: 24 }} accessibilityRole="header">
        Know when big copies finish.
      </Text>
      <Text variant="bodyRegular" tone="secondary" style={{ fontSize: 16, lineHeight: 24, marginTop: 12 }}>
        Long copies keep running while you use other apps. A notification shows their progress.
      </Text>
      <Checklist items={['Live progress, speed and time left', 'Pause or cancel without opening the app', 'Never used for ads or reminders']} />

      <View style={{ marginTop: 'auto', gap: 6 }}>
        {allowed ? (
          <>
            <View
              accessibilityLiveRegion="polite"
              style={{ height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}
            >
              <Icon name="check" size={18} color={theme.colors.success} strokeWidth={2.4} />
              <Text variant="body" color={theme.colors.success} style={{ fontFamily: theme.type.label.fontFamily }}>
                Notifications are on
              </Text>
            </View>
            <Button label="Open Pandora" icon="arrowRight" height={58} onPress={finishOnboarding} />
          </>
        ) : (
          <>
            <Button label="Allow notifications" height={58} onPress={allow} />
            <Button label="Not now" variant="plain" height={44} onPress={finishOnboarding} />
            <Text variant="caption" tone="tertiary" style={{ textAlign: 'center', marginTop: 2 }}>
              Without this, copies still run. You will see progress inside Pandora only.
            </Text>
          </>
        )}
      </View>
    </View>
  );
}

function NotificationPreview({ job, setJob }: { job: Job; setJob: (j: Job) => void }) {
  const theme = useTheme();
  const progress = useSharedValue(0.34);

  useEffect(() => {
    if (job === 'running' && !theme.reduceMotion) {
      progress.value = withRepeat(withTiming(0.58, { duration: 3600 }), -1, true);
    } else {
      cancelAnimation(progress);
    }
  }, [job, progress, theme.reduceMotion]);

  const bar = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));
  const card = {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1,
  } as const;
  const barColor = job === 'running' ? theme.colors.accent : job === 'paused' ? theme.colors.accentInk : theme.colors.textSecondary;

  return (
    <View aria-hidden={false} style={{ height: 284, marginTop: 12 }}>
      <View style={{ position: 'absolute', left: 22, right: 22, top: 40, height: 120, borderRadius: 26, backgroundColor: theme.colors.surfaceRaised }} />
      <View style={[card, { position: 'absolute', left: 10, right: 10, top: 24, height: 130, borderRadius: 26, backgroundColor: theme.colors.ground }]} />
      <View
        style={[
          card,
          {
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            borderRadius: 26,
            padding: 16,
            gap: 12,
            boxShadow: theme.isDark ? '0 24px 48px rgba(0,0,0,0.5)' : '0 24px 48px rgba(10,10,12,0.12)',
          },
        ]}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={{ width: 20, height: 20, borderRadius: 6, backgroundColor: theme.colors.accent, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="logo" size={13} color="#FFFFFF" strokeWidth={2.6} />
          </View>
          <Text variant="caption" style={{ fontFamily: theme.type.label.fontFamily }}>
            Pandora
          </Text>
          <Text variant="caption" tone="tertiary">
            · now
          </Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Image source={require('@/assets/images/onboarding/photo-1.jpg')} style={{ width: 44, height: 44, borderRadius: 12 }} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="body" style={{ fontFamily: theme.type.label.fontFamily }}>
              {JOBS[job].title}
            </Text>
            <Text variant="mono" tone="tertiary">
              {JOBS[job].meta}
            </Text>
          </View>
        </View>
        <View style={{ height: 6, borderRadius: 3, backgroundColor: theme.colors.accentSoft, overflow: 'hidden', opacity: job === 'cancelled' ? 0.35 : 1 }}>
          <Animated.View style={[{ height: 6, borderRadius: 3, backgroundColor: barColor }, bar]} />
        </View>
        <View style={{ flexDirection: 'row', gap: 8, marginLeft: -10 }}>
          {job === 'cancelled' ? (
            <JobAction label="Start again" onPress={() => setJob('running')} />
          ) : (
            <>
              <JobAction label={job === 'paused' ? 'Resume' : 'Pause'} onPress={() => setJob(job === 'paused' ? 'running' : 'paused')} />
              <JobAction label="Cancel" onPress={() => setJob('cancelled')} />
            </>
          )}
        </View>
      </View>

      <View
        style={[
          card,
          {
            position: 'absolute',
            left: 16,
            right: 16,
            top: 214,
            borderRadius: 22,
            paddingVertical: 12,
            paddingHorizontal: 14,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            boxShadow: theme.isDark ? '0 12px 28px rgba(0,0,0,0.4)' : '0 12px 28px rgba(10,10,12,0.08)',
          },
        ]}
      >
        <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: theme.colors.successSoft, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="check" size={16} color={theme.colors.success} strokeWidth={2.6} />
        </View>
        <View style={{ flex: 1, gap: 1 }}>
          <Text variant="label">Moved 3 items to Backups</Text>
          <Text variant="mono" tone="tertiary">
            11.4 MB · 09:42
          </Text>
        </View>
        <Text variant="callout" color={theme.colors.accent} style={{ fontFamily: theme.type.label.fontFamily }}>
          Open
        </Text>
      </View>
    </View>
  );
}

function JobAction({ label, onPress }: { label: string; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={{ height: 32, paddingHorizontal: 10, borderRadius: 16, justifyContent: 'center' }}>
      <Text variant="callout" color={theme.colors.accent} style={{ fontFamily: theme.type.label.fontFamily }}>
        {label}
      </Text>
    </Pressable>
  );
}
