import { Group } from '@/components/ui/Group';
import { SwitchRow } from '@/components/ui/SwitchRow';
import { Text } from '@/components/ui/Text';
import { SegmentSetting } from '@/features/settings/components/SegmentSetting';
import { SettingsRow } from '@/features/settings/components/SettingsRow';
import { SettingsScaffold } from '@/features/settings/components/SettingsScaffold';
import { SettingsSection } from '@/features/settings/components/SettingsSection';
import { formatDate } from '@/lib/format';
import { openRecoveryPhrase, openSettingsPage, openVault } from '@/lib/navigation';

import { LOCK_AFTER } from '../constants';
import { useSecuritySettingsPage } from '../hooks/useSecuritySettingsPage';
import { SecurityHero } from './SecurityHero';

/** Security & vault settings (Security artboard). */
export function SecuritySettingsContent() {
  const s = useSecuritySettingsPage();
  const { vault, settings } = s;
  const vaultState = !vault.exists ? 'no vault' : vault.unlocked ? 'vault open' : 'vault locked';
  return (
    <SettingsScaffold title="Security & vault" parent="Settings">
      <SecurityHero appLock={settings.appLock && s.hasVault} blockScreenshots={settings.blockScreenshots} vaultState={vaultState} />

      <SettingsSection title="App lock">
        <Group>
          <SwitchRow
            title="App lock"
            subtitle={s.hasVault ? 'Ask to unlock when Pandora opens' : 'Uses the vault passcode: create the vault first'}
            value={settings.appLock && s.hasVault}
            onChange={s.setAppLock}
          />
          {vault.biometricAvailable && (
            <SwitchRow title="Unlock with fingerprint" subtitle="Passcode still works as backup" value={vault.biometricEnabled} onChange={s.setFingerprint} />
          )}
          <SegmentSetting
            title="Lock after leaving"
            note={`Locks ${LOCK_AFTER[settings.lockAfter]?.note ?? 'right away'} · app lock and vault`}
            options={LOCK_AFTER.map((o, i) => ({ value: String(i), label: o.label }))}
            value={String(settings.lockAfter)}
            onChange={(v) => s.setLockAfter(Number(v))}
          />
          <SwitchRow title="Block screenshots" subtitle="Also hides Pandora in Recents" value={settings.blockScreenshots} onChange={s.setBlockScreenshots} last />
        </Group>
        {s.note && (
          <Text variant="caption" tone="secondary" style={{ marginTop: 8 }}>
            {s.note}
          </Text>
        )}
      </SettingsSection>

      <SettingsSection title="Vault">
        <Group>
          <SettingsRow icon="vault" title={vault.exists ? 'Open vault' : 'Create vault'} sub={vault.exists ? `AES-256 · ${vaultState.replace('vault ', '')}` : 'Private, encrypted files'} onPress={openVault} last={!s.hasVault} />
          {s.hasVault && (
            <>
              <SettingsRow
                icon="lock"
                title="Change vault passcode"
                sub={vault.passcodeChangedMs ? `Last changed ${formatDate(vault.passcodeChangedMs)}` : 'Six digits'}
                onPress={() => openSettingsPage('passcode')}
              />
              <SettingsRow
                icon="document"
                title="Recovery phrase"
                sub={vault.phraseShownMs ? `24 words · shown ${formatDate(vault.phraseShownMs)}` : '24 words · keep offline'}
                onPress={openRecoveryPhrase}
                last
              />
            </>
          )}
        </Group>
        <Text variant="caption" tone="tertiary" style={{ marginTop: 10, lineHeight: 17 }}>
          If you forget the passcode and lose the recovery phrase, vault files cannot be opened. Not by us, not by anyone.
        </Text>
      </SettingsSection>
    </SettingsScaffold>
  );
}
