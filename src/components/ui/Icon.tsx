import Svg, { Path } from 'react-native-svg';

/** 24×24 stroke paths copied from the design canvas artboards. */
export const iconPaths = {
  logo: 'M4 8l8-4 8 4-8 4z M4 12l8 4 8-4 M4 16l8 4 8-4',
  home: 'M4 11l8-7 8 7v9H4z',
  folder: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  clean: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z',
  tools: 'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z',
  search: 'M11 18a7 7 0 1 0 0-14a7 7 0 0 0 0 14z M20 20l-4-4',
  settings: 'M4 7h10 M18 7h2 M4 17h2 M10 17h10 M16 5v4 M8 15v4',
  chevronRight: 'M9 6l6 6-6 6',
  back: 'M15 5l-7 7 7 7',
  close: 'M6 6l12 12 M18 6L6 18',
  check: 'M5 12l5 5L20 7',
  list: 'M4 6h16 M4 12h16 M4 18h16',
  download: 'M12 4v11 M7 10l5 5 5-5 M5 20h14',
  audio: 'M9 18V6l10-2v12 M9 18a3 3 0 1 1-6 0a3 3 0 0 1 6 0 M19 16a3 3 0 1 1-6 0a3 3 0 0 1 6 0',
  apk: 'M5 10h14v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z M7 10a5 5 0 0 1 10 0',
  archive: 'M4 4h16v4H4z M5 8h14v12H5z M10 12h4',
  extract: 'M4 4h16v4H4z M5 8h14v12H5z M12 11v6 M9 14l3 3 3-3',
  trash: 'M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13',
  document: 'M6 3h8l4 4v14H6z M14 3v4h4 M9 12h6 M9 16h6',
  sdCard: 'M7 3h8l4 4v14H7z M10 6v3 M13 6v3 M16 8v1',
  analyzer: 'M4 4h9v9H4z M15 4h5v5h-5z M15 11h5v9h-5z M4 15h9v5H4z',
  sunburst: 'M12 21a9 9 0 1 0 0-18a9 9 0 0 0 0 18z M12 16a4 4 0 1 0 0-8a4 4 0 0 0 0 8z M12 3v5 M21 12h-5',
  duplicates: 'M9 9h11v11H9z M5 15H4V4h11v1',
  largeFiles: 'M4 20h16 M6 16V9 M12 16V4 M18 16v-5',
  apps: 'M5 10h14v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z M7 10a5 5 0 0 1 10 0 M9.5 7l-1-1.5 M14.5 7l1-1.5',
  network: 'M4 4h16v6H4z M4 14h16v6H4z M8 7h.01 M8 17h.01',
  wifi: 'M2 9a15 15 0 0 1 20 0 M5 12.5a10 10 0 0 1 14 0 M8.5 16a5 5 0 0 1 7 0 M12 19.5h.01',
  vault: 'M6 11h12v10H6z M8 11V8a4 4 0 0 1 8 0v3 M12 15v2',
  operations: 'M7 4v16 M3 8l4-4 4 4 M17 20V4 M13 16l4 4 4-4',
  pdf: 'M6 3h8l4 4v14H6z M14 3v4h4 M9 14h6',
  sheet: 'M5 4h14v16H5z M5 10h14 M5 15h14 M11 4v16',
  image: 'M4 4h16v16H4z M4 16l5-5 4 4 3-3 4 4 M15 9h.01',
  video: 'M4 6h12v12H4z M16 10l4-2v8l-4-2',
  file: 'M6 3h8l4 4v14H6z M14 3v4h4',
  newFolder: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M12 10v6 M9 13h6',
  newFile: 'M6 3h8l4 4v14H6z M14 3v4h4 M12 11v6 M9 14h6',
  folderCheck: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M9 13l2 2 4-4',
  plus: 'M12 5v14 M5 12h14',
  minus: 'M5 12h14',
  more: 'M5 12h.01 M12 12h.01 M19 12h.01',
  viewOptions: 'M4 7h16 M7 12h10 M10 17h4',
  arrowDown: 'M12 5v14 M6 13l6 6 6-6',
  arrowRight: 'M5 12h14 M13 6l6 6-6 6',
  chevronDown: 'M6 9l6 6 6-6',
  chevronUp: 'M6 15l6-6 6 6',
  listBullets: 'M8 6h12 M8 12h12 M8 18h12 M4 6h.01 M4 12h.01 M4 18h.01',
  grid: 'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z',
  gallery: 'M3 5h18v14H3z M3 15l5-5 4 4 3-3 6 6',
  lock: 'M5 11h14v9H5z M8 11V8a4 4 0 0 1 8 0v3',
  warn: 'M12 4l9 16H3z M12 10v4 M12 17h.01',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 11v5 M12 8h.01',
  palette:
    'M12 3a9 9 0 1 0 0 18c1 0 1.5-.8 1.5-1.5 0-.9-.8-1.2-.8-2.1 0-.8.7-1.4 1.5-1.4H17a4 4 0 0 0 4-4c0-5-4-9-9-9z M7.5 11h.01 M10 7.5h.01 M14.5 7.5h.01',
  chip: 'M7 7h10v10H7z M10 10h4v4h-4z M10 3v4 M14 3v4 M10 17v4 M14 17v4 M3 10h4 M3 14h4 M17 10h4 M17 14h4',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4z M10 21h4',
  refresh: 'M20 11a8 8 0 1 0-2.3 5.7 M20 5v6h-6',
  copy: 'M9 9h11v11H9z M5 15H4V4h11v1',
  undo: 'M9 14L4 9l5-5 M4 9h11a5 5 0 0 1 0 10h-3',
  restore: 'M3 12a9 9 0 1 0 3-6.7 M3 4v5h5',
  move: 'M4 12h12 M12 7l5 5-5 5 M20 5v14',
  share: 'M12 3v12 M7 8l5-5 5 5 M5 14v6h14v-6',
  rotate: 'M4 12a8 8 0 0 1 14-5.3 M18 3v4h-4 M20 12a8 8 0 0 1-14 5.3 M6 21v-4h4',
  eject: 'M12 5l7 8H5z M5 18h14',
  pin: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
  rename: 'M4 20h4L19 9l-4-4L4 16z M13 7l4 4',
  openWith: 'M14 4h6v6 M20 4l-9 9 M18 14v6H4V6h6',
  tag: 'M3 12V4h8l10 10-8 8z M7.5 7.5h.01',
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  play: 'M7 5l12 7-12 7z',
  pause: 'M8 5v14 M16 5v14',
  back10: 'M4.5 12a7.5 7.5 0 1 0 2.2-5.3 M4 4v3.5h3.5',
  forward10: 'M19.5 12a7.5 7.5 0 1 1-2.2-5.3 M20 4v3.5h-3.5',
  subtitles: 'M3 6h18v12H3z M7 11h3 M12 11h5 M7 14.5h6 M15 14.5h2',
  pip: 'M3 5h18v14H3z M12 12h7v5h-7z',
  fitScreen: 'M9 4v5H4 M15 4v5h5 M9 20v-5H4 M15 20v-5h5',
  fillScreen: 'M4 9V4h5 M20 9V4h-5 M4 15v5h5 M20 15v5h-5',
  skipPrev: 'M18 5L8 12l10 7z M5 5v14',
  skipNext: 'M6 5l10 7-10 7z M19 5v14',
  shuffle: 'M16 4h4v4 M4 20L20 4 M20 16v4h-4 M14 14l6 6 M4 4l5 5',
  repeat: 'M17 2l4 4-4 4 M3 11v-1a4 4 0 0 1 4-4h14 M7 22l-4-4 4-4 M21 13v1a4 4 0 0 1-4 4H3',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  unlock: 'M6 11h12v10H6z M8 11V7a4 4 0 0 1 7.5-2',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  fingerprint: 'M12 11v4 M8.5 9.5a4 4 0 0 1 7 2.5v3 M5.5 12a6.5 6.5 0 0 1 13 0v2 M8.5 13v2a3.5 3.5 0 0 0 5 3.2 M7 4.5A9 9 0 0 1 17 4.5',
  backspace: 'M9 5h11v14H9l-6-7z M12 9l6 6 M18 9l-6 6',
  eyeOff: 'M3 3l18 18 M10.6 6.1A9.8 9.8 0 0 1 12 6c5 0 9 6 9 6a15 15 0 0 1-2.6 3.2 M6.4 7.8A15 15 0 0 0 3 12s4 6 9 6a9 9 0 0 0 4.2-1',
  stop: 'M8 7h8a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z',
  stopped: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M8 12h8',
} as const;

/** Name of any icon in `iconPaths`. */
export type IconName = keyof typeof iconPaths;

/** Props for `Icon`. */
export interface IconProps {
  name: IconName;
  /** Rendered edge in px (default 20). */
  size?: number;
  /** Stroke colour. */
  color: string;
  /** Stroke width in viewBox units (default 1.8). */
  strokeWidth?: number;
  /** Fill colour for closed shapes (e.g. a pinned star); none by default. */
  fill?: string;
}

/** Stroke icon drawn from `iconPaths` with react-native-svg. */
export function Icon({ name, size = 20, color, strokeWidth = 1.8, fill = 'none' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d={iconPaths[name]}
        stroke={color}
        fill={fill}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
