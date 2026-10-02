import type { ImageSourcePropType } from 'react-native';

import type { IconName } from '@/components/ui/Icon';

/** Total number of onboarding steps, for the "1 / 3" counter. */
export const STEP_COUNT = 3;

/** Width of the design canvas; Welcome layout values scale from it. */
export const CANVAS_WIDTH = 390;

/** Width of a Welcome collage tile on the 390 px canvas. */
export const COLLAGE_TILE_WIDTH = 118;

/** Vertical gap between tiles in a collage column, on the canvas. */
export const COLLAGE_GAP = 10;

/** Canvas px per second a drifting collage column moves. */
export const COLLAGE_DRIFT_SPEED = 14;

/** Which way a collage column scrolls on its own. */
export type DriftDirection = 'up' | 'down' | 'still';

/** A photo in a collage column (height on the canvas). */
export interface CollageTile {
  src: ImageSourcePropType;
  h: number;
}

/** A column of the Welcome collage (x and first tile's top on the 390 px canvas). */
export interface CollageColumnSpec {
  x: number;
  top: number;
  drift: DriftDirection;
  tiles: CollageTile[];
}

/** Photo collage behind the Welcome screen: the left column drifts down, the right one up. */
export const WELCOME_COLUMNS: CollageColumnSpec[] = [
  {
    x: 10,
    top: -44,
    drift: 'down',
    tiles: [
      { src: require('@/assets/images/onboarding/photo-1.jpg'), h: 196 },
      { src: require('@/assets/images/onboarding/photo-2.jpg'), h: 150 },
      { src: require('@/assets/images/onboarding/photo-3.jpg'), h: 150 },
    ],
  },
  {
    x: 136,
    top: -12,
    drift: 'still',
    tiles: [
      { src: require('@/assets/images/onboarding/photo-4.jpg'), h: 150 },
      { src: require('@/assets/images/onboarding/photo-5.jpg'), h: 200 },
      { src: require('@/assets/images/onboarding/photo-6.jpg'), h: 140 },
    ],
  },
  {
    x: 262,
    top: -62,
    drift: 'up',
    tiles: [
      { src: require('@/assets/images/onboarding/photo-7.jpg'), h: 172 },
      { src: require('@/assets/images/onboarding/photo-8.jpg'), h: 150 },
      { src: require('@/assets/images/onboarding/photo-9.jpg'), h: 200 },
    ],
  },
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
