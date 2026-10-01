import { Segmented } from '@/components/ui/Segmented';
import { AccentPicker } from '@/features/settings/components/AccentPicker';
import { AccentPreview } from '@/features/settings/components/AccentPreview';
import { SettingGroup } from '@/features/settings/components/SettingGroup';
import { SettingsScaffold } from '@/features/settings/components/SettingsScaffold';
import { SettingsSection } from '@/features/settings/components/SettingsSection';
import { ThemePicker } from '@/features/settings/components/ThemePicker';
import { useThemeSettings } from '@/theme';

/** Appearance (Appearance.dc.html): theme, accent, motion, density. Saved instantly. */
export default function AppearanceScreen() {
  const [settings, update] = useThemeSettings();

  return (
    <SettingsScaffold title="Appearance" parent="Settings">
      <SettingsSection title="Theme">
        <ThemePicker value={settings.theme} onChange={(theme) => update({ theme })} />
      </SettingsSection>

      <SettingsSection title="Accent">
        <SettingGroup gap={16}>
          <AccentPicker value={settings.accent} onChange={(accent) => update({ accent })} />
          <AccentPreview accent={settings.accent} />
        </SettingGroup>
      </SettingsSection>

      <SettingsSection title="Motion">
        <SettingGroup caption="Reduced swaps springs for short fades.">
          <Segmented
            accessibilityLabel="Motion"
            value={settings.motion}
            onChange={(motion) => update({ motion })}
            options={[
              { value: 'full', label: 'Full' },
              { value: 'reduced', label: 'Reduced' },
            ]}
          />
        </SettingGroup>
      </SettingsSection>

      <SettingsSection title="Density">
        <SettingGroup caption="List rows 62 px · compact is 48 px">
          <Segmented
            accessibilityLabel="Density"
            value={settings.density}
            onChange={(density) => update({ density })}
            options={[
              { value: 'comfortable', label: 'Comfortable' },
              { value: 'compact', label: 'Compact' },
            ]}
          />
        </SettingGroup>
      </SettingsSection>
    </SettingsScaffold>
  );
}
