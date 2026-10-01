import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { Button } from '@/components/ui/controls';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { initialUriFor, pickFolder } from '@/features/access/saf';
import { useStorageAccess } from '@/features/access/useStorageAccess';
import { ERRNO } from '@/lib/files';
import { useTheme } from '@/theme';

/** Placeholder rows while the core reads a folder (LoadingHuge artboard, first frames). */
export function LoadingState() {
  const theme = useTheme();
  const pulse = useSharedValue(0.5);
  useEffect(() => {
    if (!theme.reduceMotion) pulse.value = withRepeat(withTiming(1, { duration: 700 }), -1, true);
  }, [pulse, theme.reduceMotion]);
  const style = useAnimatedStyle(() => ({ opacity: pulse.value }));
  return (
    <Animated.View accessibilityLabel="Reading folder" accessibilityRole="progressbar" style={[{ paddingTop: 16, gap: 20 }, style]}>
      {Array.from({ length: 8 }, (_, i) => (
        <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: theme.colors.surfaceRaised }} />
          <View style={{ flex: 1, gap: 8 }}>
            <View style={{ height: 10, width: `${70 - ((i * 13) % 35)}%`, borderRadius: 5, backgroundColor: theme.colors.surfaceRaised }} />
            <View style={{ height: 8, width: '30%', borderRadius: 4, backgroundColor: theme.colors.surface }} />
          </View>
        </View>
      ))}
    </Animated.View>
  );
}

/** EmptyFolder artboard: icon, message, New folder. */
export function EmptyState({ canCreate, onCreate }: { canCreate: boolean; onCreate: () => void }) {
  const theme = useTheme();
  return (
    <View style={{ alignItems: 'center', paddingTop: 56, paddingHorizontal: 12, gap: 10 }}>
      <View
        style={{
          width: 72,
          height: 72,
          borderRadius: 24,
          backgroundColor: theme.colors.kinds.folder.bg,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 6,
        }}
      >
        <Icon name="folder" size={34} color={theme.colors.kinds.folder.fg} strokeWidth={1.6} />
      </View>
      <Text variant="title" style={{ textAlign: 'center' }}>
        This folder is empty
      </Text>
      <Text variant="subhead" tone="secondary" style={{ textAlign: 'center', lineHeight: 19 }}>
        {canCreate ? 'Make a folder inside it to get started.' : 'Nothing here yet.'}
      </Text>
      {canCreate && (
        <View style={{ marginTop: 10, alignSelf: 'stretch' }}>
          <Button label="New folder" variant="secondary" onPress={onCreate} />
        </View>
      )}
    </View>
  );
}

/** A folder Pandora cannot read (no access, gone, I/O error). */
export function ErrorState({ errorCode, message }: { errorCode: number; message: string }) {
  const theme = useTheme();
  const { allFiles, requestAllFiles } = useStorageAccess();
  const denied = errorCode === ERRNO.EACCES || errorCode === ERRNO.EPERM;
  const title = denied ? 'Pandora can’t open this folder' : errorCode === ERRNO.ENOENT ? 'This folder is gone' : 'Couldn’t read this folder';
  const body = denied
    ? allFiles
      ? 'Android is blocking access to it.'
      : 'Turn on All files access so Pandora can browse every folder.'
    : errorCode === ERRNO.ENOENT
      ? 'It was moved or deleted.'
      : message;
  return (
    <View style={{ paddingTop: 40, gap: 10 }}>
      <View style={{ width: 56, height: 56, borderRadius: 18, backgroundColor: theme.colors.dangerSoft, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="warn" size={26} color={theme.colors.danger} />
      </View>
      <Text variant="title">{title}</Text>
      <Text variant="subhead" tone="secondary" style={{ lineHeight: 19 }}>
        {body}
      </Text>
      {denied && !allFiles && (
        <View style={{ marginTop: 10 }}>
          <Button label="Allow all files access" onPress={requestAllFiles} />
        </View>
      )}
    </View>
  );
}

/**
 * Android/data and Android/obb (Restricted.dc.html). Shizuku is not wired up yet, so this offers
 * the system folder picker, which some phones still allow.
 */
export function RestrictedState({ path }: { path: string }) {
  const theme = useTheme();
  const { setFolders } = useStorageAccess();
  const which = /\/Android\/obb/.test(path) ? 'obb' : 'data';
  const tryPicker = async () => {
    const picked = await pickFolder(initialUriFor(`Android/${which}`));
    if (picked) setFolders((prev) => (prev.some((f) => f.uri === picked.uri) ? prev : [picked, ...prev]));
  };
  return (
    <View style={{ paddingTop: 20, gap: 14 }}>
      <View
        style={{
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderWidth: 1,
          borderRadius: theme.radius.card,
          padding: 16,
          gap: 10,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: theme.colors.surfaceRaised, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="lock" size={18} color={theme.colors.text} />
          </View>
          <Text variant="headline">Restricted by Android</Text>
        </View>
        <Text variant="subhead" tone="secondary" style={{ lineHeight: 19 }}>
          Android keeps each app&apos;s {which} folder private, even with All files access.
        </Text>
      </View>

      <View
        style={{
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderWidth: 1,
          borderRadius: theme.radius.card,
          padding: 16,
          gap: 8,
        }}
      >
        <Text variant="body" style={{ fontFamily: theme.type.label.fontFamily }}>
          Grant with folder picker
        </Text>
        <Text variant="caption" tone="tertiary">
          One app folder at a time
        </Text>
        <Text variant="subhead" tone="secondary" style={{ lineHeight: 19 }}>
          Uses the system picker. Works on some phones only; Android 13 and later usually block it.
        </Text>
        <View style={{ marginTop: 6 }}>
          <Button label="Try folder picker" variant="secondary" onPress={tryPicker} />
        </View>
      </View>
    </View>
  );
}
