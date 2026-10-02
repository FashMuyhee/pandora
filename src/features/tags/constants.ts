import type { Tag } from './types';

/** Tag colour swatches, in picker order (Tags artboard). */
export const TAG_COLORS: { name: string; color: string }[] = [
  { name: 'Yellow', color: '#F5C04A' },
  { name: 'Red', color: '#FF6B6B' },
  { name: 'Green', color: '#6FD39B' },
  { name: 'Orange', color: '#FFAE70' },
  { name: 'Blue', color: '#8AB8FF' },
  { name: 'Purple', color: '#D5A6F0' },
  { name: 'Teal', color: '#6FE0CF' },
  { name: 'Grey', color: '#B8B8C0' },
];

/** Tags offered before the user makes their own. */
export const DEFAULT_TAGS: Tag[] = [
  { id: 'work', name: 'Work', color: '#8AB8FF' },
  { id: 'personal', name: 'Personal', color: '#6FD39B' },
  { id: 'receipts', name: 'Receipts', color: '#FFAE70' },
  { id: 'travel', name: 'Travel', color: '#F5C04A' },
  { id: 'to-print', name: 'To print', color: '#6FE0CF' },
];

/** Longest tag name. */
export const TAG_NAME_MAX = 24;
