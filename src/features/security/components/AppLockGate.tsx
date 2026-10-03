import { getVault } from 'pandora-core';
import { StyleSheet, View } from 'react-native';

import { useAppLock } from '../hooks/useAppLock';
import { LockScreen } from './LockScreen';

/** Covers the app with the lock screen while the app lock is engaged (root layout). */
export function AppLockGate() {
  const { locked, biometric, unlock } = useAppLock();
  if (!locked) return null;
  const vault = getVault();
  return (
    <View style={StyleSheet.absoluteFill}>
      <LockScreen
        title="Pandora"
        status="Locked"
        footnote="App lock · uses your vault passcode"
        biometric={biometric}
        tryBiometric={() => vault.authenticate('Unlock Pandora')}
        tryPasscode={(code) => vault.verifyPasscode(code)}
        readStatus={() => vault.status()}
        onUnlocked={unlock}
      />
    </View>
  );
}
