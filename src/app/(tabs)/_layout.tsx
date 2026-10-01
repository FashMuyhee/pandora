import { BlurTargetView } from 'expo-blur';
import { TabList, TabSlot, TabTrigger, Tabs } from 'expo-router/ui';
import { useRef } from 'react';
import { StyleSheet, View } from 'react-native';

import { DockItem, GlassDock } from '@/components/dock/GlassDock';
import { useTheme } from '@/theme';

export default function TabsLayout() {
  const theme = useTheme();
  const blurTarget = useRef<View>(null);

  return (
    <Tabs style={{ flex: 1, backgroundColor: theme.colors.ground }}>
      <BlurTargetView ref={blurTarget} style={StyleSheet.absoluteFill}>
        <TabSlot />
      </BlurTargetView>
      <TabList asChild>
        <GlassDock blurTarget={blurTarget}>
          <TabTrigger name="index" href="/" asChild>
            <DockItem name="index" label="Home" icon="home" />
          </TabTrigger>
          <TabTrigger name="files" href="/files" asChild>
            <DockItem name="files" label="Files" icon="folder" />
          </TabTrigger>
          <TabTrigger name="clean" href="/clean" asChild>
            <DockItem name="clean" label="Clean" icon="clean" />
          </TabTrigger>
          <TabTrigger name="tools" href="/tools" asChild>
            <DockItem name="tools" label="Tools" icon="tools" />
          </TabTrigger>
        </GlassDock>
      </TabList>
    </Tabs>
  );
}
