import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `ApkActions`. */
export interface ApkActionsProps {
  /** Version already installed ('' when it isn't). */
  installedVersion: string;
  /** The APK has the same version as the installed app. */
  sameVersion: boolean;
  /** An extraction is running: Extract is dimmed and says so. */
  extracting: boolean;
  onInstall: () => void;
  onOpen: () => void;
  onExtract: () => void;
}

/** Bottom actions of APK details: Extract, Open when the app is installed, and Install / Update / Reinstall. */
export function ApkActions({ installedVersion, sameVersion, extracting, onInstall, onOpen, onExtract }: ApkActionsProps) {
  const insets = useSafeAreaInsets();
  const installed = !!installedVersion;
  const label = !installed ? 'Install' : sameVersion ? 'Reinstall' : 'Update';
  return (
    <View style={[styles.row, { paddingBottom: insets.bottom + 16 }]}>
      <ExtractButton busy={extracting} onPress={onExtract} />
      {installed && (
        <View style={styles.item}>
          <Button label="Open" variant="secondary" onPress={onOpen} />
        </View>
      )}
      <View style={styles.item}>
        <Button label={label} onPress={onInstall} />
      </View>
    </View>
  );
}

/** Outlined "Extract" pill with a leading download arrow (ApkDetails artboard). */
function ExtractButton({ busy, onPress }: { busy: boolean; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={busy ? 'Extracting' : 'Extract'}
      accessibilityState={{ disabled: busy, busy }}
      disabled={busy}
      onPress={onPress}
      style={({ pressed }) => [
        styles.extract,
        {
          borderColor: theme.colors.border,
          backgroundColor: pressed ? theme.colors.pressed : theme.colors.surface,
          opacity: busy ? 0.6 : 1,
        },
      ]}
    >
      <Icon name="download" size={18} color={theme.colors.text} />
      <Text variant="label">{busy ? 'Extracting…' : 'Extract'}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingTop: 12 },
  item: { flex: 1 },
  extract: { height: 54, paddingHorizontal: 20, borderRadius: 27, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
});
