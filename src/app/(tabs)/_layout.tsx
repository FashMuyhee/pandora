import { BlurTargetView } from 'expo-blur';
import type { Href } from 'expo-router';
import { TabList, TabSlot, TabTrigger, Tabs } from 'expo-router/ui';
import { useRef } from 'react';
import { StyleSheet, View } from 'react-native';

import { DockVisibilityProvider } from '@/components/dock/DockVisibility';
import { DockItem, GlassDock, type DockTab } from '@/components/dock/GlassDock';
import type { IconName } from '@/components/ui/Icon';
import { useRescanOnResume } from '@/features/storage/hooks/useRescanOnResume';
import { MiniPlayer } from '@/features/viewer/components/audio/MiniPlayer';
import { useTheme } from '@/theme';

/** Dock tabs in order. */
const TABS: (DockTab & { icon: IconName; href: Href })[] = [
  { name: 'index', label: 'Home', icon: 'home', href: '/' },
  { name: 'files', label: 'Files', icon: 'folder', href: '/files' },
  { name: 'clean', label: 'Clean', icon: 'clean', href: '/clean' },
  { name: 'tools', label: 'Tools', icon: 'tools', href: '/tools' },
];

/**
 * Tab navigator with the floating glass dock (and the mini player above it while music plays);
 * the dock blurs the tab content behind it. Also rescans storage when the app comes back after
 * files changed elsewhere.
 */
export default function TabsLayout() {
  const theme = useTheme();
  useRescanOnResume();
  const blurTarget = useRef<View>(null);

  return (
    <DockVisibilityProvider>
      <Tabs style={{ flex: 1, backgroundColor: theme.colors.ground }}>
        <BlurTargetView ref={blurTarget} style={StyleSheet.absoluteFill}>
          <TabSlot />
        </BlurTargetView>
        <MiniPlayer />
        <TabList asChild>
          <GlassDock blurTarget={blurTarget} tabs={TABS}>
            {TABS.map((t) => (
              <TabTrigger key={t.name} name={t.name} href={t.href} asChild>
                <DockItem name={t.name} label={t.label} icon={t.icon} />
              </TabTrigger>
            ))}
          </GlassDock>
        </TabList>
      </Tabs>
    </DockVisibilityProvider>
  );
}
