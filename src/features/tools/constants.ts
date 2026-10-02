import type { Href } from 'expo-router';

import type { IconName } from '@/components/ui/Icon';

/** A tool on the Tools hub. */
export interface Tool {
  title: string;
  sub: string;
  icon: IconName;
  /** Route when the tool exists; otherwise it is marked "Soon". */
  href?: Href;
}

/** Grid or list presentation of the tools. */
export type ToolsView = 'grid' | 'list';

/** Tools in display order. */
export const TOOLS: Tool[] = [
  { title: 'Duplicates', sub: 'Identical files', icon: 'duplicates', href: '/duplicates' },
  { title: 'Large files', sub: 'Over 100 MB', icon: 'largeFiles', href: { pathname: '/category', params: { kind: 'large' } } },
  { title: 'Apps', sub: 'Installed apps', icon: 'apps', href: '/apps' },
  { title: 'Network', sub: 'SMB, SFTP, LAN', icon: 'network' },
  { title: 'Wi-Fi transfer', sub: 'Share with a browser', icon: 'wifi' },
  { title: 'Vault', sub: 'Private files', icon: 'vault' },
  { title: 'Trash', sub: 'Recently deleted', icon: 'trash', href: '/trash' },
  { title: 'Operations', sub: 'Copies and moves', icon: 'operations', href: '/operations' },
];
