import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { JOB_COPY, type JobState } from '../constants';
import { useJobProgress } from '../hooks/useJobProgress';
import { JobAction } from './JobAction';

const THUMB = require('@/assets/images/onboarding/photo-1.jpg');

/** Props for `JobNotification`. */
export interface JobNotificationProps {
  job: JobState;
  onChange: (job: JobState) => void;
}

/** Interactive mock of the copy-progress notification: pause, resume, cancel, start again. */
export function JobNotification({ job, onChange }: JobNotificationProps) {
  const theme = useTheme();
  const bar = useJobProgress(job, theme.reduceMotion);
  const barColor = job === 'running' ? theme.colors.accent : job === 'paused' ? theme.colors.accentInk : theme.colors.textSecondary;
  const label = { fontFamily: theme.type.label.fontFamily };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          boxShadow: theme.isDark ? '0 24px 48px rgba(0,0,0,0.5)' : '0 24px 48px rgba(10,10,12,0.12)',
        },
      ]}
    >
      <View style={styles.appRow}>
        <IconWell icon="logo" size={20} radius={6} iconSize={13} strokeWidth={2.6} background={theme.colors.accent} color="#FFFFFF" />
        <Text variant="caption" style={label}>
          Pandora
        </Text>
        <Text variant="caption" tone="tertiary">
          · now
        </Text>
      </View>
      <View style={styles.content}>
        <Image source={THUMB} style={styles.thumb} />
        <View style={styles.text}>
          <Text variant="body" style={label}>
            {JOB_COPY[job].title}
          </Text>
          <Text variant="mono" tone="tertiary">
            {JOB_COPY[job].meta}
          </Text>
        </View>
      </View>
      <View style={[styles.track, { backgroundColor: theme.colors.accentSoft, opacity: job === 'cancelled' ? 0.35 : 1 }]}>
        <Animated.View style={[styles.fill, { backgroundColor: barColor }, bar]} />
      </View>
      <View style={styles.actions}>
        {job === 'cancelled' ? (
          <JobAction label="Start again" onPress={() => onChange('running')} />
        ) : (
          <>
            <JobAction label={job === 'paused' ? 'Resume' : 'Pause'} onPress={() => onChange(job === 'paused' ? 'running' : 'paused')} />
            <JobAction label="Cancel" onPress={() => onChange('cancelled')} />
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { position: 'absolute', left: 0, right: 0, top: 0, borderWidth: 1, borderRadius: 26, padding: 16, gap: 12 },
  appRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  content: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  thumb: { width: 44, height: 44, borderRadius: 12 },
  text: { flex: 1, gap: 2 },
  track: { height: 6, borderRadius: 3, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3 },
  actions: { flexDirection: 'row', gap: 8, marginLeft: -10 },
});
