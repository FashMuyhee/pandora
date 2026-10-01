import { Paths } from 'expo-file-system';
import { useMemo } from 'react';
import { View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { Icon } from '@/components/ui/Icon';
import { IconButton } from '@/components/ui/IconButton';
import { Text } from '@/components/ui/Text';
import { formatBytes, splitBytes } from '@/lib/format';
import { useTheme } from '@/theme';

/** Home artboard (Main.dc.html). M0: header + live internal storage summary. */
export default function HomeScreen() {
  const theme = useTheme();
  const storage = useMemo(() => {
    const total = Paths.totalDiskSpace;
    const free = Paths.availableDiskSpace;
    return { total, free, used: Math.max(total - free, 0) };
  }, []);
  const used = splitBytes(storage.used);
  const usedRatio = storage.total > 0 ? storage.used / storage.total : 0;

  return (
    <Screen>
      <View style={{ height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View
            style={{
              width: 26,
              height: 26,
              borderRadius: theme.radius.sm,
              backgroundColor: theme.colors.accent,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="logo" size={16} color={theme.colors.onPrimary} strokeWidth={2.4} />
          </View>
          <Text variant="title" accessibilityRole="header">
            Pandora
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: theme.space.sm }}>
          <IconButton icon="search" accessibilityLabel="Search" />
          <IconButton icon="settings" accessibilityLabel="Settings" />
        </View>
      </View>

      <View style={{ gap: 14 }}>
        <Text variant="subhead" tone="secondary" style={{ letterSpacing: 0.2 }}>
          Internal storage
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10 }}>
          <Text variant="display" tabular>
            {used.value}
          </Text>
          <Text variant="body" tone="secondary" style={{ fontSize: 17 }}>
            {used.unit} of {formatBytes(storage.total)}
          </Text>
        </View>
        <View
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 0, max: 100, now: Math.round(usedRatio * 100) }}
          style={{ flexDirection: 'row', gap: 3, height: 6 }}
        >
          <View style={{ flex: usedRatio, backgroundColor: theme.colors.category.other, borderRadius: 3 }} />
          <View style={{ flex: 1 - usedRatio, backgroundColor: theme.colors.category.free, borderRadius: 3 }} />
        </View>
        <Text variant="caption" tone="secondary">
          {formatBytes(storage.free)} free
        </Text>
      </View>
    </Screen>
  );
}
