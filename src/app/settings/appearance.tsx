import * as Haptics from 'expo-haptics';
import { Pressable, View } from 'react-native';

import { Group, Segmented } from '@/components/ui/controls';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { SettingsScaffold, SettingsSection } from '@/features/settings/SettingsScaffold';
import { accents, palettes, useTheme, useThemeSettings, type AccentName, type ThemePreference } from '@/theme';

const THEMES: { value: ThemePreference; name: string; note: string }[] = [
  { value: 'system', name: 'System', note: 'Follows Android. Light by day, dark at night.' },
  { value: 'light', name: 'Light', note: 'Light grounds, black primary buttons.' },
  { value: 'dark', name: 'Dark', note: 'Near-black grounds with soft grey cards.' },
  { value: 'amoled', name: 'AMOLED', note: 'True black. Saves battery on OLED screens. No shadows.' },
];

const ACCENTS: AccentName[] = ['iris', 'sky', 'mint', 'lime', 'amber', 'coral'];

/** Appearance (Appearance.dc.html): theme, accent, motion, density. Saved instantly. */
export default function AppearanceScreen() {
  const theme = useTheme();
  const [settings, update] = useThemeSettings();
  const current = THEMES.find((t) => t.value === settings.theme)!;
  const accentName = settings.accent[0]!.toUpperCase() + settings.accent.slice(1);

  return (
    <SettingsScaffold title="Appearance" parent="Settings">
      <SettingsSection title="Theme">
        <View accessibilityRole="radiogroup" accessibilityLabel="Theme" style={{ flexDirection: 'row', gap: 10 }}>
          {THEMES.map((t) => {
            const on = t.value === settings.theme;
            return (
              <Pressable
                key={t.value}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                accessibilityLabel={t.name}
                onPress={() => {
                  Haptics.selectionAsync();
                  update({ theme: t.value });
                }}
                style={{ flex: 1, alignItems: 'center', gap: 8 }}
              >
                <View style={{ width: '100%', height: 118, borderRadius: 16, padding: 3, borderWidth: 2, borderColor: on ? theme.colors.accent : 'transparent' }}>
                  <ThemePreview value={t.value} />
                  {on && (
                    <View
                      style={{
                        position: 'absolute',
                        top: -7,
                        right: -7,
                        width: 22,
                        height: 22,
                        borderRadius: 11,
                        backgroundColor: theme.colors.accent,
                        borderWidth: 2,
                        borderColor: theme.colors.ground,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Icon name="check" size={12} color={theme.colors.onPrimary} strokeWidth={3.4} />
                    </View>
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
        <Text variant="caption" tone="tertiary" style={{ marginTop: 12, marginHorizontal: 4 }}>
          {current.note}
        </Text>
      </SettingsSection>

      <SettingsSection title="Accent">
        <Group style={{ padding: 16, gap: 16 }}>
          <View accessibilityRole="radiogroup" accessibilityLabel="Accent colour" style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {ACCENTS.map((a) => {
              const on = a === settings.accent;
              const hex = theme.isDark ? accents[a].dark : accents[a].light;
              return (
                <Pressable
                  key={a}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={a[0]!.toUpperCase() + a.slice(1)}
                  onPress={() => {
                    Haptics.selectionAsync();
                    update({ accent: a });
                  }}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    borderWidth: 2,
                    borderColor: on ? theme.colors.text : 'transparent',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: hex, alignItems: 'center', justifyContent: 'center' }}>
                    {on && <Icon name="check" size={14} color={theme.isDark ? '#0A0A0C' : '#FFFFFF'} strokeWidth={3.2} />}
                  </View>
                </Pressable>
              );
            })}
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="callout" style={{ fontFamily: theme.type.label.fontFamily }}>
              {accentName}
              {settings.accent === 'iris' ? ' (default)' : ''}
            </Text>
            <Text variant="mono" tone="secondary" style={{ fontSize: 13 }}>
              {theme.colors.accent}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }} aria-hidden>
            <View style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: theme.colors.surfaceRaised, overflow: 'hidden' }}>
              <View style={{ width: '62%', height: 6, borderRadius: 3, backgroundColor: theme.colors.accent }} />
            </View>
            <View style={{ height: 30, paddingHorizontal: 12, borderRadius: 15, backgroundColor: theme.colors.accentSoft, justifyContent: 'center' }}>
              <Text variant="caption" color={theme.colors.accentInk} style={{ fontFamily: theme.type.label.fontFamily }}>
                3 selected
              </Text>
            </View>
            <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: theme.colors.accent, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="plus" size={18} color={theme.colors.onPrimary} strokeWidth={2.2} />
            </View>
          </View>
        </Group>
      </SettingsSection>

      <SettingsSection title="Motion">
        <Group style={{ padding: 16, gap: 12 }}>
          <Segmented
            accessibilityLabel="Motion"
            value={settings.motion}
            onChange={(motion) => update({ motion })}
            options={[
              { value: 'full', label: 'Full' },
              { value: 'reduced', label: 'Reduced' },
            ]}
          />
          <Text variant="caption" tone="tertiary" style={{ lineHeight: 17 }}>
            Reduced swaps springs for short fades.
          </Text>
        </Group>
      </SettingsSection>

      <SettingsSection title="Density">
        <Group style={{ padding: 16, gap: 12 }}>
          <Segmented
            accessibilityLabel="Density"
            value={settings.density}
            onChange={(density) => update({ density })}
            options={[
              { value: 'comfortable', label: 'Comfortable' },
              { value: 'compact', label: 'Compact' },
            ]}
          />
          <Text variant="caption" tone="tertiary">
            List rows 62 px · compact is 48 px
          </Text>
        </Group>
      </SettingsSection>
    </SettingsScaffold>
  );
}

/** Mini screen preview drawn in the target theme's own colours. */
function ThemePreview({ value }: { value: ThemePreference }) {
  const theme = useTheme();
  if (value === 'system') {
    return (
      <View style={{ flex: 1, borderRadius: 11, overflow: 'hidden', flexDirection: 'row', borderWidth: 1, borderColor: theme.colors.border }}>
        <View style={{ flex: 1, backgroundColor: palettes.light.ground }} />
        <View style={{ flex: 1, backgroundColor: palettes.dark.ground }} />
      </View>
    );
  }
  const p = palettes[value];
  const ink = p.text;
  const soft = value === 'light' ? '#C9C9CF' : value === 'dark' ? '#3A3A42' : '#2A2A30';
  return (
    <View style={{ flex: 1, borderRadius: 11, paddingVertical: 10, paddingHorizontal: 8, gap: 5, backgroundColor: p.ground, borderWidth: 1, borderColor: p.border }}>
      <View style={{ width: '60%', height: 7, borderRadius: 4, backgroundColor: ink }} />
      <View style={{ width: '36%', height: 4, borderRadius: 2, backgroundColor: soft }} />
      <View style={{ height: 18, borderRadius: 6, backgroundColor: value === 'light' ? p.surface : value === 'dark' ? '#17171B' : p.surface, marginTop: 4 }} />
      <View style={{ height: 18, borderRadius: 6, backgroundColor: value === 'light' ? p.surface : value === 'dark' ? '#17171B' : p.surface }} />
      <View style={{ alignSelf: 'flex-end', marginTop: 'auto', width: 16, height: 16, borderRadius: 8, backgroundColor: theme.colors.accent }} />
    </View>
  );
}
