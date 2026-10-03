import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { useRecoveryPhrase } from '../hooks/useRecoveryPhrase';
import { RecoveryAck } from './RecoveryAck';
import { RecoveryWords } from './RecoveryWords';
import { VaultPage } from './VaultPage';

/** Props for `RecoveryPhrase`. */
export interface RecoveryPhraseProps {
  /** Shown right after creating the vault (step 2, needs the paper tick). */
  setup: boolean;
  unlocked: boolean;
}

/** The 24-word recovery phrase (VaultRecovery artboard). */
export function RecoveryPhrase({ setup, unlocked }: RecoveryPhraseProps) {
  const theme = useTheme();
  const r = useRecoveryPhrase(setup, unlocked);
  return (
    <VaultPage
      eyebrow={setup ? 'Step 2 of 2' : undefined}
      title="Recovery phrase"
      intro="If you forget your passcode or reinstall Pandora, these 24 words are the only way back in. Write them on paper, in order."
      footer={<Button label={setup ? 'Continue' : 'Done'} disabled={!r.canContinue} onPress={r.done} />}
    >
      <RecoveryWords words={r.words} hidden={r.hidden} onReveal={r.reveal} />
      <View style={styles.buttons}>
        <Pressable accessibilityRole="button" onPress={r.tryCopy} style={[styles.pill, { borderColor: theme.colors.border }]}>
          <Icon name="copy" size={15} color={theme.colors.textTertiary} />
          <Text variant="callout" tone="tertiary">
            Copy blocked
          </Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={r.toggleHidden} style={[styles.pill, { borderColor: theme.colors.border }]}>
          <Icon name={r.hidden ? 'eye' : 'eyeOff'} size={15} color={theme.colors.text} />
          <Text variant="callout">{r.hidden ? 'Show' : 'Hide'}</Text>
        </Pressable>
      </View>
      <Text variant="caption" accessibilityLiveRegion="polite" color={r.copyTried ? theme.colors.warning : theme.colors.textTertiary} style={styles.note}>
        {r.note}
      </Text>
      {setup && <RecoveryAck checked={r.ack} onToggle={r.toggleAck} />}
    </VaultPage>
  );
}

const styles = StyleSheet.create({
  buttons: { flexDirection: 'row', gap: 10 },
  pill: { flex: 1, height: 44, borderRadius: 22, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  note: { lineHeight: 17 },
});
