import type { ImageSourcePropType } from 'react-native';

import type { IconName } from '@/components/ui/Icon';

/** Total number of onboarding steps, for the "1 / 3" counter. */
export const STEP_COUNT = 3;

/** Width of the design canvas; Welcome layout values scale from it. */
export const CANVAS_WIDTH = 390;

/** Collage tile on the Welcome artboard (x, y, height on the 390 px canvas; tiles are 118 wide). */
export interface CollageTile {
  src: ImageSourcePropType;
  x: number;
  y: number;
  h: number;
}

/** Photo collage behind the Welcome screen. */
export const WELCOME_TILES: CollageTile[] = [
  { src: require('@/assets/images/onboarding/photo-1.jpg'), x: 10, y: -44, h: 196 },
  { src: require('@/assets/images/onboarding/photo-2.jpg'), x: 10, y: 162, h: 150 },
  { src: require('@/assets/images/onboarding/photo-3.jpg'), x: 10, y: 322, h: 150 },
  { src: require('@/assets/images/onboarding/photo-4.jpg'), x: 136, y: -12, h: 150 },
  { src: require('@/assets/images/onboarding/photo-5.jpg'), x: 136, y: 148, h: 200 },
  { src: require('@/assets/images/onboarding/photo-6.jpg'), x: 136, y: 358, h: 140 },
  { src: require('@/assets/images/onboarding/photo-7.jpg'), x: 262, y: -62, h: 172 },
  { src: require('@/assets/images/onboarding/photo-8.jpg'), x: 262, y: 120, h: 150 },
  { src: require('@/assets/images/onboarding/photo-9.jpg'), x: 262, y: 280, h: 200 },
];

/** An expandable value proposition on the Welcome screen. */
export interface WelcomeValue {
  title: string;
  sub: string;
  /** Shown when expanded. */
  more: string;
  icon: IconName;
}

/** Value propositions on the Welcome screen. */
export const WELCOME_VALUES: WelcomeValue[] = [
  {
    title: 'See everything at a glance',
    sub: 'Photos, videos, docs and storage',
    more: 'Home shows every volume, category and recent file the moment you open it.',
    icon: 'grid',
  },
  {
    title: 'Free up space safely',
    sub: 'Deletes go to Trash first, for 30 days',
    more: 'Clean finds duplicates and large files. You review everything before it goes.',
    icon: 'clean',
  },
  {
    title: 'Private by design',
    sub: 'Works offline, nothing is tracked',
    more: 'No account, no analytics. Cloud features only run when you say so.',
    icon: 'lock',
  },
];

/** Promises on the storage access step. */
export const ACCESS_PROMISES = ['Nothing leaves your phone unless you send it', 'No ads, no tracking, no accounts', 'Deletes go to Trash first'];

/** Promises on the notifications step. */
export const NOTIFICATION_PROMISES = ['Live progress, speed and time left', 'Pause or cancel without opening the app', 'Never used for ads or reminders'];

/** Folders offered as one-tap grants on the Choose folders step. */
export const SUGGESTED_FOLDERS = ['Documents', 'Pictures', 'Music'];

/** State of the demo copy job in the notification preview. */
export type JobState = 'running' | 'paused' | 'cancelled';

/** Text of the demo notification for each job state. */
export const JOB_COPY: Record<JobState, { title: string; meta: string }> = {
  running: { title: 'Copying 128 photos to SD card', meta: '42% · 38 MB/s · 1 min left' },
  paused: { title: 'Paused · 128 photos to SD card', meta: '42% · 2.1 of 5.0 GB' },
  cancelled: { title: 'Copy cancelled', meta: '54 of 128 photos copied' },
};
