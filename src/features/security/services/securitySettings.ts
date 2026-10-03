/** Security settings outside React (the lock services read them on app state changes). */

import { keys, readPersisted, writePersisted } from '@/lib/store';

import { DEFAULT_SECURITY, type SecuritySettings } from '../constants';

/**
 * The saved security settings.
 *
 * @returns Settings with defaults filled in.
 */
export function readSecurity(): SecuritySettings {
  return { ...DEFAULT_SECURITY, ...readPersisted<Partial<SecuritySettings>>(keys.security, {}) };
}

/**
 * Saves a change to the security settings.
 *
 * @param patch - Fields to change.
 * @returns The new settings.
 */
export function updateSecurity(patch: Partial<SecuritySettings>): SecuritySettings {
  const next = { ...readSecurity(), ...patch };
  writePersisted(keys.security, next);
  return next;
}
