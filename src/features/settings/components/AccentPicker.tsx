import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { capitalize } from '@/lib/format';
import { accents, useTheme, type AccentName } from '@/theme';

import { ACCENT_OPTIONS } from '../constants';

/** Props for `AccentPicker`. */
export interface AccentPickerProps {
  value: AccentName;
  onChange: (accent: AccentName) => void;
}

/** Row of accent colour swatches, shown in the current scheme's variant of each accent. */
export function AccentPicker({ value, onChange }: AccentPickerProps) {
  const theme = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Accent colour" style={styles.row}>
      {ACCENT_OPTIONS.map((a) => {
        const on = a === value;
        return (
          <Pressable
            key={a}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            accessibilityLabel={capitalize(a)}
            onPress={() => {
              Haptics.selectionAsync();
              onChange(a);
            }}
            style={[styles.ring, { borderColor: on ? theme.colors.text : 'transparent' }]}
          >
            <View style={[styles.swatch, { backgroundColor: theme.isDark ? accents[a].dark : accents[a].light }]}>
              {on && <Icon name="check" size={14} color={theme.isDark ? '#0A0A0C' : '#FFFFFF'} strokeWidth={3.2} />}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  ring: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  swatch: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
