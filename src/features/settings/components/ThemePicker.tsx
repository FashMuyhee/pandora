import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';

import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { useTheme, type ThemePreference } from '@/theme';

import { THEME_OPTIONS } from '../constants';
import { ThemePreview } from './ThemePreview';

/** Props for `ThemePicker`. */
export interface ThemePickerProps {
  value: ThemePreference;
  onChange: (theme: ThemePreference) => void;
}

/** Four theme preview cards with a check on the selected one, and its note underneath. */
export function ThemePicker({ value, onChange }: ThemePickerProps) {
  const theme = useTheme();
  const note = THEME_OPTIONS.find((t) => t.value === value)?.note;
  return (
    <>
      <View accessibilityRole="radiogroup" accessibilityLabel="Theme" style={styles.row}>
        {THEME_OPTIONS.map((t) => {
          const on = t.value === value;
          return (
            <Pressable
              key={t.value}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              accessibilityLabel={t.name}
              onPress={() => {
                Haptics.selectionAsync();
                onChange(t.value);
              }}
              style={styles.option}
            >
              <View style={[styles.frame, { borderColor: on ? theme.colors.accent : 'transparent' }]}>
                <ThemePreview value={t.value} />
                {on && (
                  <IconWell
                    icon="check"
                    size={22}
                    radius={11}
                    iconSize={12}
                    strokeWidth={3.4}
                    background={theme.colors.accent}
                    color={theme.colors.onPrimary}
                    style={[styles.check, { borderColor: theme.colors.ground }]}
                  />
                )}
              </View>
              <Text
                variant="callout"
                color={on ? theme.colors.text : theme.colors.textSecondary}
                style={{ fontFamily: on ? theme.type.label.fontFamily : theme.type.callout.fontFamily }}
              >
                {t.name}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Text variant="caption" tone="tertiary" style={styles.note}>
        {note}
      </Text>
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10 },
  option: { flex: 1, alignItems: 'center', gap: 8 },
  frame: { width: '100%', height: 118, borderRadius: 16, padding: 3, borderWidth: 2 },
  check: { position: 'absolute', top: -7, right: -7, borderWidth: 2 },
  note: { marginTop: 12, marginHorizontal: 4 },
});
