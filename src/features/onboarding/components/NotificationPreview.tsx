import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';

import type { JobState } from '../constants';
import { DoneToast } from './DoneToast';
import { JobNotification } from './JobNotification';

/** Stack of mock notifications on the notifications step; the top one is interactive. */
export function NotificationPreview() {
  const theme = useTheme();
  const [job, setJob] = useState<JobState>('running');
  return (
    <View style={styles.root}>
      {/* Two cards peeking out behind the main notification. */}
      <View style={[styles.back, { backgroundColor: theme.colors.surfaceRaised }]} />
      <View style={[styles.middle, { backgroundColor: theme.colors.ground, borderColor: theme.colors.border }]} />
      <JobNotification job={job} onChange={setJob} />
      <DoneToast />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { height: 284, marginTop: 12 },
  back: { position: 'absolute', left: 22, right: 22, top: 40, height: 120, borderRadius: 26 },
  middle: { position: 'absolute', left: 10, right: 10, top: 24, height: 130, borderRadius: 26, borderWidth: 1 },
});
