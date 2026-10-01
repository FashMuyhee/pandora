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
  trash: 'M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13',
  document: 'M6 3h8l4 4v14H6z M14 3v4h4 M9 12h6 M9 16h6',
  sdCard: 'M7 3h8l4 4v14H7z M10 6v3 M13 6v3 M16 8v1',
  analyzer: 'M4 4h9v9H4z M15 4h5v5h-5z M15 11h5v9h-5z M4 15h9v5H4z',
  duplicates: 'M9 9h11v11H9z M5 15H4V4h11v1',
  largeFiles: 'M4 20h16 M6 16V9 M12 16V4 M18 16v-5',
  apps: 'M5 10h14v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z M7 10a5 5 0 0 1 10 0 M9.5 7l-1-1.5 M14.5 7l1-1.5',
  network: 'M4 4h16v6H4z M4 14h16v6H4z M8 7h.01 M8 17h.01',
  wifi: 'M2 9a15 15 0 0 1 20 0 M5 12.5a10 10 0 0 1 14 0 M8.5 16a5 5 0 0 1 7 0 M12 19.5h.01',
  vault: 'M6 11h12v10H6z M8 11V8a4 4 0 0 1 8 0v3 M12 15v2',
  operations: 'M7 4v16 M3 8l4-4 4 4 M17 20V4 M13 16l4 4 4-4',
} as const;

export type IconName = keyof typeof iconPaths;

export interface IconProps {
  name: IconName;
  size?: number;
  color: string;
  strokeWidth?: number;
}

export function Icon({ name, size = 20, color, strokeWidth = 1.8 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d={iconPaths[name]}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
